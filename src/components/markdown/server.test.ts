import { describe, expect, it } from "@effect/vitest";

import { compileMarkdown, markdownPlainText } from "./server";

describe("Markdown compiler", () => {
  it("keeps published English and French anchors and searchable inline code", () => {
    const source = `## Déjà vu & café

## Use \`Foo.bar()\` here

## Déjà vu & café

See **bold** and \`x\`.

\`\`\`ts
hidden
\`\`\``;
    const { html } = compileMarkdown(source);
    for (const id of ["dj-vu-caf", "use-foobar-here", "dj-vu-caf-1"]) {
      expect(html).toContain(`id="${id}"`);
      expect(html).toContain(`href="#${id}"`);
    }
    expect(markdownPlainText(source)).toBe(
      "Déjà vu & café Use Foo.bar() here Déjà vu & café See bold and x .",
    );
  });

  it("preserves link and image policy for destinations the parser accepts", () => {
    const { html } = compileMarkdown(
      '[External](https://example.com "Example") [Relative](./chapter) ![Diagram](/diagram.png "A & B") ![Fallback](./diagram.png)',
    );
    expect(html).toContain(
      '<a href="https://example.com" title="Example" target="_blank" rel="noreferrer">External</a>',
    );
    expect(html).toContain('<a href="#">Relative</a>');
    expect(html).toContain(
      '<img src="/diagram.png" alt="Diagram" title="A &amp; B">',
    );
    expect(html).not.toContain("./diagram.png");
    expect(html).toContain("Fallback");
  });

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
    const result = compileMarkdown(`::::Tabs
:::Tab{label="React"}
**Usage**

~~~tsx
<Example />
~~~
:::

:::Tab{label="HTML"}
- \`effect\`
- [Unsafe](javascript:alert(1))
:::
::::`);

    const [block] = result.codeBlocks;
    expect(block.tabs?.map(({ label }) => label)).toEqual(["React", "HTML"]);
    expect(block.tabs?.[0].html).toContain("<strong>Usage</strong>");
    expect(block.tabs?.[0].codeBlocks).toEqual([
      { code: "<Example />", language: "tsx" },
    ]);
    expect(block.tabs?.[1].html).toContain(
      "<li><code data-inline-code>effect</code></li>",
    );
    expect(block.tabs?.[1].html).toContain("[Unsafe](javascript:alert(1))");
    expect(block.tabs?.[1].html).not.toContain("href=");
  });

  it("preserves legacy YAML tabs and renders malformed fences as code", () => {
    const { codeBlocks } = compileMarkdown(`~~~tabs
- label: Legacy
  markdown: "**Still works**"
~~~`);
    expect(codeBlocks[0].tabs?.[0].html).toContain(
      "<strong>Still works</strong>",
    );
    expect(
      compileMarkdown("```tabs\n- label: invalid\n```").codeBlocks[0].tabs,
    ).toBeUndefined();
  });

  it("keeps panel prose when a Tabs container cannot be rendered", () => {
    const { html, codeBlocks } = compileMarkdown(`::::Tabs
:::Tab
Missing label.
:::

Ordinary prose.
::::`);
    expect(html).toContain("Missing label.");
    expect(html).toContain("Ordinary prose.");
    expect(codeBlocks).toEqual([]);
  });

  it("keeps panel prose inside a quote when tabs are not at the top level", () => {
    const { html, codeBlocks } = compileMarkdown(`> ::::Tabs
> :::Tab{label="One"}
> First panel.
> :::
>
> :::Tab{label="Two"}
> Second panel.
> :::
> ::::
>
> Still quoted.`);

    expect(codeBlocks).toEqual([]);
    expect(html).toBe(
      "<blockquote><p>First panel.</p><p>Second panel.</p><p>Still quoted.</p></blockquote>",
    );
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
      "<script>alert(1)</script>\n\n[unsafe](javascript:alert(1))\n\n::Widget",
    );

    expect(result.html).not.toContain("<script>");
    expect(result.html).toContain("&lt;script&gt;");
    // The parser recovers rejected destinations and unknown islands as text.
    expect(result.html).toContain("[unsafe](javascript:alert(1))");
    expect(result.html).toContain("::Widget");
    expect(result.html).not.toContain("href=");
  });
});
