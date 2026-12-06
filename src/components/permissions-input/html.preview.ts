import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { PermissionsInput } from "./html";
import { applyChange, example, initialSelection } from "./index.preview";

const Message = UiSchema.TaggedEnum({
  Changed: {
    ids: Schema.Array(Schema.String),
    checked: Schema.Boolean,
  },
}).annotate({ identifier: "PermissionsInputPreviewMessage" });

export const Preview = Html.component({
  name: "PermissionsInputPreview",
  model: Schema.Record(Schema.String, Schema.Boolean),
  message: Message,
  restore: false,
}).make({
  init: () => initialSelection,
  update: { Changed: ($, event) => applyChange($.model, event) },
  view: (h, selected) =>
    PermissionsInput(h, {
      props: example(selected),
      onEmit: {
        Changed: ({ ids, checked }) => Message.Changed({ ids, checked }),
      },
    }),
});
