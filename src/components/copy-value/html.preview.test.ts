import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlServer } from "effect/ui/html";
import { Preview } from "./html.preview";

it.effect(
  "renders all CopyValue examples without child identity conflicts",
  () =>
    Effect.gen(function* () {
      const { html, failures } = yield* HtmlServer.renderToHtml(Preview, {});
      expect(failures).toEqual([]);
      expect(html.match(/<input\b/g)).toHaveLength(5);
      expect(html).toContain('type="text"');
      expect(html).toContain('type="password"');
    }),
);
