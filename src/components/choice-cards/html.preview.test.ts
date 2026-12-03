import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlServer } from "effect/ui/html";
import { Preview } from "./html.preview";

it.effect(
  "renders both Choice Cards examples without child identity conflicts",
  () =>
    Effect.gen(function* () {
      const { html, failures } = yield* HtmlServer.renderToHtml(Preview, {});
      expect(failures).toEqual([]);
      expect(html).toContain('type="radio"');
      expect(html).toContain('type="checkbox"');
    }),
);
