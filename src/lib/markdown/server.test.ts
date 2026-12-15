import { describe, expect, it } from "@effect/vitest";

import { compileMarkdown } from "./server";

describe("Markdown compiler", () => {
  it("escapes inline code exactly once", () => {
    const result = compileMarkdown(
      '`SingleRunner.layer({ runnerStorage: "memory" })` `<script> &quot; &`',
    );

    expect(result.html).toContain(
      "<code data-inline-code>SingleRunner.layer({ runnerStorage: &quot;memory&quot; })</code>",
    );
    expect(result.html).toContain(
      "<code data-inline-code>&lt;script&gt; &amp;quot; &amp;</code>",
    );
    expect(result.html).not.toContain("<script>");
  });

  it("renders incomplete streamed Markdown safely", () => {
    const emphasis = compileMarkdown("A **partial");
    const fence = compileMarkdown("```ts\nconst answer = 42;");

    expect(emphasis.html).toContain("**partial");
    expect(fence.codeBlocks).toEqual([
      { code: "const answer = 42;", language: "ts" },
    ]);
    expect(fence.html).toContain(
      '<markdown-code-block data-index="0"></markdown-code-block>',
    );
  });

  it("compiles tab panels with normal Markdown and fenced code", () => {
    const result = compileMarkdown(`\`\`\`\`tabs
- label: React
  markdown: |
    **Usage**

    \`\`\`tsx
    <Example />
    \`\`\`
- label: HTML
  markdown: |
    - \`effect\`
    - [Unsafe](javascript:alert(1))
\`\`\`\``);

    const [block] = result.codeBlocks;
    expect(block.tabs?.map(({ label }) => label)).toEqual(["React", "HTML"]);
    expect(block.tabs?.[0].html).toContain("<strong>Usage</strong>");
    expect(block.tabs?.[0].codeBlocks).toEqual([
      { code: "<Example />", language: "tsx" },
    ]);
    expect(block.tabs?.[1].html).toContain(
      "<li><code data-inline-code>effect</code></li>",
    );
    expect(block.tabs?.[1].html).not.toContain("javascript:");
    expect(
      compileMarkdown("```tabs\n- label: invalid\n```").codeBlocks[0].tabs,
    ).toBeUndefined();
  });

  it("renders spaced and compact task markers without changing regular list items", () => {
    const { html } = compileMarkdown(
      "- [x]fdafd\n- [ ] Open\n- A regular item",
    );
    expect(html).toContain(
      '<li data-markdown-task><input type="checkbox" disabled checked> fdafd</li>',
    );
    expect(html).toContain(
      '<li data-markdown-task><input type="checkbox" disabled> Open</li>',
    );
    expect(html).toContain("<li>A regular item</li>");
  });

  it("escapes raw HTML and blocks unsafe URLs", () => {
    const result = compileMarkdown(
      "<script>alert(1)</script> [unsafe](javascript:alert(1))",
    );

    expect(result.html).not.toContain("<script>");
    expect(result.html).toContain("&lt;script&gt;");
    expect(result.html).toContain('href="#"');
  });
});
