import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component, View } from "effect/ui";
import { Story } from "effect/ui/testing";
import {
  DocsEvents,
  DocsMessage,
  docsOptions,
  docsBehaviours,
  docsPageNeighbors,
  isDocsDocumentLoading,
  isDocsSearchLoading,
  docsSearchGroups,
} from "./index";
import { docsSearchLayer } from "../client";

it("loads a new docs article without hiding the current article on refresh", () => {
  const page = { slug: "introduction", locale: "en" };
  const refreshing = AsyncResult.success(page, { waiting: true });
  expect(
    isDocsDocumentLoading(AsyncResult.initial(), undefined, "en", undefined),
  ).toBe(true);
  expect(isDocsDocumentLoading(refreshing, page, "en", undefined)).toBe(false);
  expect(isDocsDocumentLoading(refreshing, page, "en", "search")).toBe(true);
  expect(isDocsDocumentLoading(refreshing, page, "fr", undefined)).toBe(true);
  expect(
    isDocsDocumentLoading(AsyncResult.success({}), undefined, "en", "missing"),
  ).toBe(false);
});

it("shows loading only while a nonempty remote search is pending", () => {
  expect(isDocsSearchLoading("guide", undefined, true)).toBe(true);
  expect(isDocsSearchLoading("guide", AsyncResult.initial(true), true)).toBe(
    true,
  );
  expect(
    isDocsSearchLoading(
      "guide",
      AsyncResult.success([], { waiting: true }),
      true,
    ),
  ).toBe(true);
  expect(isDocsSearchLoading("guide", AsyncResult.success([]), true)).toBe(
    false,
  );
  expect(isDocsSearchLoading(" ", undefined, true)).toBe(false);
  expect(isDocsSearchLoading("guide", undefined, false)).toBe(false);
});

it("finds neighboring articles in visible sidebar order across sections", () => {
  const home = { href: "/fr/docs", label: "Aperçu" };
  const api = { href: "/fr/docs/api", label: "API" };
  const search = { href: "/fr/docs/search", label: "Recherche" };
  const groups = [
    {
      label: "Guides",
      items: [
        home,
        { href: "https://example.com", label: "External", external: true },
        api,
      ],
    },
    { label: "Référence", items: [search] },
  ];
  expect(docsPageNeighbors(groups, home.href)).toEqual({ next: api });
  expect(docsPageNeighbors(groups, api.href)).toEqual({
    previous: home,
    next: search,
  });
  expect(docsPageNeighbors(groups, search.href)).toEqual({ previous: api });
  expect(docsPageNeighbors(groups, "/fr/docs/hidden")).toEqual({});
});

it.effect(
  "searches indexed document text and clears the query on selection or close",
  () =>
    Effect.gen(function* () {
      const model = Component.define(docsOptions)
        .make({
          ...docsBehaviours,
          view: () => View.text(""),
        })
        .pipe(Component.provide(docsSearchLayer));
      const story = yield* Story.make(model, { locale: "fr" });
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
      story
        .send(DocsMessage.Selected({ href: "/fr/docs/api" }))
        .emitted(DocsEvents.Selected({ href: "/fr/docs/api" }));
      expect(story.model).toBe("");

      story
        .send(DocsMessage.QueryChanged({ query: "API" }))
        .send(DocsMessage.Closed());
      expect(
        docsSearchGroups(groups, story.model)[0]?.items.map(({ id }) => id),
      ).toEqual(["/fr/docs", "/fr/docs/api"]);
    }),
);
