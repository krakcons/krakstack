import type { Html } from "effect/ui/html";
import {
  MarkdownContent,
  type MarkdownContentProps,
} from "@krak-stack/registry/markdown/html";

// Compile the source on the server with compileMarkdown, then pass the result here.
export const article = <Msg>(
  h: Html.H<Msg>,
  compiled: Pick<MarkdownContentProps, "html" | "codeBlocks">,
) => MarkdownContent(h, { props: compiled });
