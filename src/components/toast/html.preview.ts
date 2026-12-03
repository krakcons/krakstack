import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { ToastProvider, ToastRequests, type ToastData } from "./html";
import { toastExamplePositions, toastExamples } from "./index.preview";
import { ToastPositionSchema } from "./schema";

const Message = UiSchema.TaggedEnum({
  Add: { type: Schema.String, title: Schema.String },
  Action: {},
  Undo: {},
  Load: {},
  Complete: {},
  Clear: {},
});
const add = (toast: ToastData) => ({ _tag: "RequestedAdd", toast }) as const;
const close = (id: string) => ({ _tag: "RequestedClose", id }) as const;
const Undo = Html.component({
  name: "ToastUndo",
  model: Schema.Null,
  message: Message,
}).make({
  init: () => null,
  update: ($, message) =>
    message._tag === "Undo"
      ? $.send(ToastRequests, close("demo-action")).send(
          ToastRequests,
          add({
            id: "restored",
            title: m.toast_demo_restored(),
            type: "success",
          }),
        )
      : null,
  view: (h) =>
    Button(h, {
      props: { type: "button" },
      variant: "link",
      onPress: Message.Undo(),
    }).children(m.toast_demo_undo()),
});
const Examples = Html.component({
  name: "ToastExamples",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: {
    Add: ($, { type, title }) =>
      $.send(
        ToastRequests,
        add({
          id: `demo-${type}`,
          title,
          type,
          description: m.toast_demo_description(),
        }),
      ),
    Action: ($) =>
      $.send(
        ToastRequests,
        add({
          id: "demo-action",
          title: m.toast_demo_action_title(),
          type: "info",
          timeout: 0,
        }),
      ),
    Undo: ($) => $.model,
    Load: ($) =>
      $.set(true).send(
        ToastRequests,
        add({
          id: "demo-progress",
          title: m.toast_demo_loading_title(),
          type: "loading",
          timeout: 0,
        }),
      ),
    Complete: ($) =>
      $.set(false).send(ToastRequests, {
        _tag: "RequestedUpdate",
        id: "demo-progress",
        title: m.toast_demo_complete_title(),
        type: "success",
        timeout: 5000,
      }),
    Clear: ($) =>
      $.set(false)
        .send(ToastRequests, close("demo-success"))
        .send(ToastRequests, close("demo-info"))
        .send(ToastRequests, close("demo-warning"))
        .send(ToastRequests, close("demo-error"))
        .send(ToastRequests, close("demo-action"))
        .send(ToastRequests, close("demo-progress"))
        .send(ToastRequests, close("restored")),
  },
  view: (h, loading) =>
    h.div.class("grid gap-3").children(
      h.div.class("flex flex-wrap gap-2").children(
        ...toastExamples().map(({ type, title, label }) =>
          Button(h, {
            variant: "outline",
            props: { type: "button" },
            onPress: Message.Add({ type, title }),
          })
            .key(type)
            .children(label),
        ),
        Button(h, {
          variant: "outline",
          props: { type: "button" },
          onPress: Message.Action(),
        }).children(m.toast_demo_action()),
        Button(h, {
          variant: "outline",
          props: { type: "button", disabled: loading },
          onPress: Message.Load(),
        }).children(m.toast_demo_loading()),
        loading &&
          Button(h, {
            variant: "outline",
            props: { type: "button" },
            onPress: Message.Complete(),
          }).children(m.toast_demo_complete()),
        Button(h, {
          variant: "ghost",
          props: { type: "button" },
          onPress: Message.Clear(),
        }).children(m.toast_demo_clear()),
      ),
      h.p.class("text-muted-foreground text-sm").children(m.toast_demo_help()),
    ),
});

const Position = UiSchema.TaggedEnum({
  Set: { position: ToastPositionSchema },
});
const isPosition = Schema.is(ToastPositionSchema);
export const Preview = Html.component({
  name: "ToastPreview",
  model: ToastPositionSchema,
  message: Position,
}).make({
  init: () => "bottom-right",
  update: { Set: (_, { position }) => position },
  view: (h, position) =>
    ToastProvider(h, {
      props: { position, locale: getLocale() },
      renderAction: (id) => (id === "demo-action" ? Undo(h, {}) : null),
      view: () =>
        h.div.class("grid gap-4").children(
          h.label.class("grid w-fit gap-2 text-sm font-medium").children(
            m.toast_demo_position(),
            h.select
              .class("rounded-md border border-input bg-background px-2 py-1.5")
              .value(position)
              .on("change", ({ value }) =>
                isPosition(value)
                  ? Position.Set({ position: value })
                  : undefined,
              )
              .children(
                toastExamplePositions().map(({ value, label }) =>
                  h.option.key(value).attr("value", value).children(label),
                ),
              ),
          ),
          Examples(h, {}),
        ),
    }),
});
