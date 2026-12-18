import { describe, expect, it } from "@effect/vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { compileMarkdown } from "./server";

import { MarkdownContent } from "./react";

describe("MarkdownContent", () => {
  it("renders compiled prose and highlighted code", () => {
    const compiled = compileMarkdown(`Read **this**.

\`\`\`ts
const answer = 42;
\`\`\``);
    const html = renderToStaticMarkup(
      <MarkdownContent codeBlocks={compiled.codeBlocks} html={compiled.html} />,
    );

    expect(html).toContain("<strong>this</strong>");
    expect(html).toContain("th-keyword");
    expect(html).toContain("answer");
    expect(html).not.toContain("markdown-code-block");
  });

  it("renders tabs from the same Markdown containers as Effect UI", () => {
    const { html, codeBlocks } = compileMarkdown(`::::Tabs
:::Tab{label="Package"}
**Package instructions**
:::

:::Tab{label="Source"}
Source instructions
:::
::::`);
    const markup = renderToStaticMarkup(
      <MarkdownContent html={html} codeBlocks={codeBlocks} />,
    );

    expect(markup).toContain('role="tab"');
    expect(markup).toContain("Source");
    expect(markup).toContain("<strong>Package instructions</strong>");
    expect(markup).not.toContain("markdown-code-block");
  });
});
