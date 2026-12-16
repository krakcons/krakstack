import { Option, Schema } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { Input } from "@/components/effectcn/input";
import * as m from "@/paraglide/messages";
import { CreateExample } from "../../../schema";
import { ExampleScope, SaveExample } from "../index";

const Model = Schema.Struct({
  name: Schema.String,
  description: Schema.String,
  status: Schema.Literals(["idle", "invalid", "saving", "failed"]),
}).annotate({ identifier: "ExampleFormModel" });
const Message = UiSchema.TaggedEnum({
  NameChanged: { value: Schema.String },
  DescriptionChanged: { value: Schema.String },
  Submitted: {},
  Saved: {},
  SaveFailed: {},
});
const initial = () => Model.make({ name: "", description: "", status: "idle" });
const Form = Html.component({
  name: "ExampleForm",
  props: ExampleScope,
  model: Model,
  message: Message,
  restore: false,
});

export const ExampleForm = Form.make({
  init: initial,
  update: Form.update({
    NameChanged: ($, { value }) => ({
      ...$.model,
      name: value,
      status: "idle",
    }),
    DescriptionChanged: ($, { value }) => ({ ...$.model, description: value }),
    Submitted: ($) => {
      if ($.model.status === "saving") return $.model;
      const payload = Schema.decodeUnknownOption(CreateExample)({
        name: $.model.name.trim(),
        description: $.model.description.trim() || undefined,
      });
      if (Option.isNone(payload)) return { ...$.model, status: "invalid" };
      return $.set({ ...$.model, status: "saving" }).run(
        SaveExample.make({
          scopeKey: $.props.scopeKey,
          payload: payload.value,
        }).pipe(
          Command.match({
            onSuccess: () => Message.Saved(),
            onFailure: () => Message.SaveFailed(),
          }),
        ),
      );
    },
    Saved: () => initial(),
    SaveFailed: ($) => ({ ...$.model, status: "failed" }),
  }),
  view: (h, model) => {
    const saving = model.status === "saving";
    return h.form
      .class("grid gap-3")
      .on("submit", Message.Submitted())
      .children(
        h.label.children(
          m.agent_example_name(),
          Input(h, {
            props: { value: model.name, disabled: saving },
            onUpdate: Message.NameChanged,
          }).attr(
            "aria-invalid",
            model.status === "invalid" ? "true" : undefined,
          ),
        ),
        h.label.children(
          m.agent_example_description(),
          Input(h, {
            props: { value: model.description, disabled: saving },
            onUpdate: Message.DescriptionChanged,
          }),
        ),
        model.status === "invalid" &&
          h.p.attr("role", "alert").children(m.agent_example_name_required()),
        model.status === "failed" &&
          h.p.attr("role", "alert").children(m.agent_example_save_failed()),
        Button(h, { loading: saving, props: { type: "submit" } }).children(
          m.agent_example_create(),
        ),
      );
  },
});
