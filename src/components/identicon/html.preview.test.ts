import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlServer } from "effect/ui/html";
import { Preview } from "./html.preview";

it.effect(
  "renders the same seeds in all six variants without key collisions",
  () =>
    Effect.gen(function* () {
      const { html, failures } = yield* HtmlServer.renderToHtml(Preview, {});

      expect(failures).toEqual([]);
      expect(html.match(/<svg\b/g)).toHaveLength(48);
    }),
);
