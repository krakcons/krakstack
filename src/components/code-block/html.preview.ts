import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { CodeBlock } from "./html";
import { codeBlockPreviewProps } from "./index.preview";

export const Preview = Html.component({
  name: "CodeBlockPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => CodeBlock(h, { props: codeBlockPreviewProps }),
});
