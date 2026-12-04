import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { Story } from "effect/ui/testing";
import { DocsMessage, DocsSearchModel, docsSearchGroups } from "./index";

it.effect(
  "searches indexed document text and clears the query on selection or close",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(DocsSearchModel, {});
      const groups = [
        {
          label: "Guides",
          items: [
            { href: "/fr/docs", label: "Aperçu" },
            {
              href: "/fr/docs/api",
              label: "API",
              searchText: "api jeton personnalise",
            },
            { href: "https://example.com", label: "Jeton", external: true },
          ],
        },
      ];

      story.send(DocsMessage.QueryChanged({ query: "personnalisé jeton" }));
      expect(
        docsSearchGroups(groups, story.model)[0]?.items.map(({ id }) => id),
      ).toEqual(["/fr/docs/api"]);
      story.send(DocsMessage.Selected({ href: "/fr/docs/api" }));
      expect(story.model).toBe("");

      story
        .send(DocsMessage.QueryChanged({ query: "API" }))
        .send(DocsMessage.Closed());
      expect(
        docsSearchGroups(groups, story.model)[0]?.items.map(({ id }) => id),
      ).toEqual(["/fr/docs", "/fr/docs/api"]);
    }),
);
