import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlServer } from "effect/ui/html";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { compileMarkdown } from "./server";
import { MarkdownContent } from "./html";

it.effect(
  "renders semantic Markdown, blocks unsupported content, and delegates fences to highlighted code",
  () =>
    Effect.gen(function* () {
      const { html, failures } = yield* HtmlServer.renderToHtml(
        MarkdownContent,
        {
          html: '<h2 id="hi">Hello &amp; salut</h2><p><a href="/about">About</a> <a href="javascript:test()">Other</a></p><script>bad()</script><ol start="3"><li data-markdown-task><input type="checkbox" checked> Task</li></ol><markdown-code-block data-index="0"></markdown-code-block><p>Between</p><markdown-code-block data-index="1"></markdown-code-block>',
          codeBlocks: [
            { code: 'const tag = "<img>";', language: "ts" },
            { code: "second", language: "unknown" },
          ],
        },
      );
      expect(failures).toEqual([]);
      expect(html).toContain('<h2 id="hi">Hello &amp; salut</h2>');
      expect(html).toContain('href="/about"');
      expect(html).not.toContain("javascript:");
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
      compileMarkdown(`\`\`\`\`tabs
 - label: Package
   markdown: |
     \`\`\`bash
     bun add @krak-stack/registry
     \`\`\`
 - label: Command
   markdown: |
     \`\`\`bash
     bunx shadcn add @krak-stack/markdown-html
     \`\`\`
 \`\`\`\``),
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
