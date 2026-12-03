import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlServer } from "effect/ui/html";
import { Preview } from "./html.preview";

it.effect(
  "server renders all CopyButton variants without identity conflicts",
  () =>
    Effect.gen(function* () {
      const { html, failures } = yield* HtmlServer.renderToHtml(Preview, {});
      expect(failures).toEqual([]);
      expect(html.match(/<button\b/g)).toHaveLength(3);
    }),
);
