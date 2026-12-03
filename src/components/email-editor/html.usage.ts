import { Html } from "effect/ui/html";
import {
  EmailEditor,
  EmailEditorEvents,
  EmailEditorPropsSchema,
} from "@krak-stack/registry/email-editor/html";

export const LegacyEmail = Html.component({
  name: "LegacyEmail",
  props: EmailEditorPropsSchema,
  model: EmailEditorPropsSchema.fields.value,
  message: EmailEditorEvents,
}).make({
  init: ({ props }) => props.value,
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) =>
    EmailEditor(h, {
      props: { ...h.props, value },
      onEmit: { Changed: EmailEditorEvents.Changed },
      // Render the host's delivery preview in slots.preview when available.
    }),
});
