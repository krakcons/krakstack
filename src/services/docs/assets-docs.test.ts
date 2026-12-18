import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlServer } from "effect/ui/html";
import { MarkdownContent } from "@/components/markdown/html";
import { compileMarkdownDocument } from "@/components/markdown/server";
import { assetsMarkdownSections } from "./assets-docs";

it.effect(
  "renders split Assets headings with the IDs in the table of contents",
  () =>
    Effect.gen(function* () {
      const page = compileMarkdownDocument(`## Repeated heading

{{assets-access-table}}

## Repeated heading

{{assets-api-reference}}

## Repeated heading`);

      const sections = assetsMarkdownSections(page) ?? [];
      const rendered = yield* Effect.forEach(sections, (section) =>
        HtmlServer.renderToHtml(MarkdownContent, section),
      );

      expect(rendered.flatMap(({ failures }) => failures)).toEqual([]);
      expect(
        rendered.map(({ html }) => /<h2 id="([^"]+)"/.exec(html)?.[1]),
      ).toEqual(page.headings.map(({ id }) => id));
    }),
);
