import {
  MarkdownContent,
  type MarkdownContentProps,
} from "@krak-stack/registry/markdown/react";

// Pass the result of compileMarkdown from a Bun server or a build step.
export const Article = ({
  html,
  codeBlocks,
}: Pick<MarkdownContentProps, "html" | "codeBlocks">) => (
  <MarkdownContent html={html} codeBlocks={codeBlocks} />
);
