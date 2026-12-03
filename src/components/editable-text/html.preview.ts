import { Effect, Layer, Redacted, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { EditableText, SaveEditableText } from "./html";
import { initialText, maxLength, simulateSave } from "./index.preview";
const Text = Schema.Redacted(Schema.String);
const Message = UiSchema.TaggedEnum({
  Failed: { fail: Schema.Boolean },
  Saved: { value: Text },
  Configured: {},
});
class SetFailure extends Command.Service<SetFailure>()(
  "editable-text-preview/SetFailure",
  { args: { fail: Schema.Boolean }, success: Message },
) {}
const demoActions = Layer.unwrap(
  Effect.sync(() => {
    let shouldFail = false;
    return Layer.merge(
      SaveEditableText.layerFromEffect((value) =>
        simulateSave(value, shouldFail),
      ),
      SetFailure.toLayer(({ fail }) =>
        Effect.sync(() => {
          shouldFail = fail;
          return Message.Configured();
        }),
      ),
    );
  }),
);
const Demo = Html.component({
  name: "EditableTextPreview",
  model: Schema.Struct({ value: Text, fail: Schema.Boolean }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ value: Redacted.make(initialText), fail: false }),
  update: ($, event) => {
    if (event._tag === "Saved") return $.evolve({ value: event.value });
    if (event._tag === "Failed")
      return $.evolve({ fail: event.fail }).run(
        SetFailure.make({ fail: event.fail }),
      );
    return $.model;
  },
  view: (h, model) =>
    h.div.class("grid max-w-lg gap-4").children(
      h.label.class("flex items-center gap-2 text-sm").children(
        h.input
          .attr("type", "checkbox")
          .checked(model.fail)
          .on("change", ({ checked }) => Message.Failed({ fail: checked })),
        m.interactions_simulate_failure(),
      ),
      EditableText(h, {
        props: {
          value: Redacted.value(model.value),
          label: m.interactions_project_name(),
          locale: getLocale(),
          maxLength,
        },
        onEmit: ({ value }) => Message.Saved({ value }),
      }),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_edit_help()),
    ),
});
export const Preview = Demo.pipe(
  Component.provide(demoActions, { local: true }),
);
