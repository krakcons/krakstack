import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { PermissionsInput } from "@krak-stack/registry/permissions-input/html";

const Message = UiSchema.TaggedEnum({
  Changed: { ids: Schema.Array(Schema.String), checked: Schema.Boolean },
}).annotate({ identifier: "DocumentPermissionsMessage" });

export const DocumentPermissions = Html.component({
  name: "DocumentPermissions",
  model: Schema.Record(Schema.String, Schema.Boolean),
  message: Message,
}).make({
  init: () => ({}),
  update: {
    Changed: ($, { ids, checked }) => ({
      ...$.model,
      ...Object.fromEntries(ids.map((id) => [id, checked])),
    }),
  },
  view: (h, selected) =>
    PermissionsInput(h, {
      props: {
        title: "Permissions",
        selectAllLabel: "Select all",
        clearAllLabel: "Clear all",
        groups: [
          {
            id: "documents",
            label: "Documents",
            options: [{ id: "read", label: "Read documents" }],
          },
        ],
        selected,
      },
      onEmit: {
        Changed: ({ ids, checked }) => Message.Changed({ ids, checked }),
      },
    }),
});
