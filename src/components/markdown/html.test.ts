import { expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { HtmlServer } from "effect/ui/html";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { compileMarkdown } from "./server";
import { MarkdownContent } from "./html";
import { MarkdownContentPropsSchema, MarkdownHtmlPropsSchema } from "./schema";

it("requires panel documents for Effect UI without rejecting React-only tabs", () => {
  const { document } = compileMarkdown("## Article");
  const codeBlocks = [
    {
      code: "",
      language: "tabs",
      tabs: [{ label: "First", html: "<p>Panel</p>", codeBlocks: [] }],
    },
  ];
  expect(Schema.is(MarkdownContentPropsSchema)({ html: "", codeBlocks })).toBe(
    true,
  );
  expect(Schema.is(MarkdownHtmlPropsSchema)({ document, codeBlocks })).toBe(
    false,
  );
});

it.effect(
  "renders semantic Markdown, blocks unsupported content, and delegates fences to highlighted code",
  () =>
    Effect.gen(function* () {
      const { html, failures } = yield* HtmlServer.renderToHtml(
        MarkdownContent,
        compileMarkdown(`## Hello & salut

[About](/about) [Other](javascript:test())

<script>bad()</script>

3. [x]Task

> ~~~ts
> const tag = "<img>";
> ~~~

Between

~~~unknown
second
~~~`),
      );
      expect(failures).toEqual([]);
      expect(html).toContain('<h2 id="hello-salut">Hello &amp; salut');
      expect(html).toContain('href="#hello-salut"');
      expect(html).toContain('href="/about"');
      expect(html).not.toContain('href="javascript:');
      expect(html).not.toContain("<script");
      expect(html).toContain('<ol start="3">');
      expect(html).toContain("<li data-markdown-task");
      expect(html).toContain("checked");
      expect(html).toContain('class="th-token th-keyword">const</span>');
      expect(html).toContain("&lt;img&gt;");
      expect(html).toContain('<code class="language-plaintext">second</code>');
    }),
);

it.effect("switches compiled Markdown tabs to the selected panel", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(
      MarkdownContent,
      compileMarkdown(`~~~text
Before the tabs
~~~

::::Tabs
:::Tab{label="Package"}
~~~bash
bun add @krak-stack/registry
~~~
:::

:::Tab{label="Command"}
~~~bash
bunx shadcn add @krak-stack/markdown-html
~~~
:::
::::

~~~text
After the tabs
~~~`),
    );
    yield* play
      .expect(HtmlLocator.role("tabpanel", { name: "Package" }))
      .toHaveText(/bun add @krak-stack\/registry/);
    yield* play.click(HtmlLocator.role("tab", { name: "Command" }));
    yield* play
      .expect(HtmlLocator.role("tabpanel", { name: "Command" }))
      .toHaveText(/bunx shadcn add @krak-stack\/markdown-html/);
    yield* play
      .expect(HtmlLocator.role("tabpanel", { name: "Package" }))
      .toHaveCount(0);
  }).pipe(Effect.provide(TestHost.layer())),
);
