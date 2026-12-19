import { Schema } from "effect";
import { Html } from "effect/ui/html";
import {
  MarkdownInput,
  MarkdownInputEvents,
} from "@krak-stack/registry/markdown-input/html";

export const Note = Html.component({
  name: "Note",
  model: Schema.String,
  message: MarkdownInputEvents,
}).make({
  init: () => "## Meeting notes\n\nBring the **draft**.",
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) =>
    MarkdownInput(h, {
      props: {
        value,
        label: "Meeting notes",
        variables: [{ key: "first_name", label: "First name" }],
      },
      onEmit: { Changed: MarkdownInputEvents.Changed },
    }),
});
