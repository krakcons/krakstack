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
  docsSearchGroups,
  docsSearchResults,
} from "./index";
import { docsSearchIndexLayer, docsSearchLayer } from "../client";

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

it("shows ranked navigation matches before the index loads or if it fails", () => {
  const groups = [
    {
      label: "Guides",
      items: [
        { href: "/fr/docs/api", label: "API", description: "Un modèle" },
        { href: "/fr/docs/template", label: "Modèle" },
      ],
    },
  ];
  for (const result of [
    undefined,
    AsyncResult.initial(true),
    AsyncResult.fail("unavailable"),
  ]) {
    const search = docsSearchResults(groups, "modele", result, true);
    expect(search.loading).toBe(false);
    expect(search.groups[0]?.items.map(({ id }) => id)).toEqual([
      "/fr/docs/template",
      "/fr/docs/api",
    ]);
  }
  expect(docsSearchResults(groups, "jeton", undefined, true).loading).toBe(
    true,
  );
  expect(docsSearchResults(groups, " ", undefined, true).loading).toBe(false);
  expect(docsSearchResults(groups, "jeton", undefined, false).loading).toBe(
    false,
  );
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
        .pipe(
          Component.provide(docsSearchIndexLayer),
          Component.provide(docsSearchLayer),
        );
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

      story
        .send(DocsMessage.Opened())
        .send(DocsMessage.QueryChanged({ query: "personnalisé jeton" }));
      expect(
        docsSearchGroups(groups, story.model.query)[0]?.items.map(
          ({ id }) => id,
        ),
      ).toEqual(["/fr/docs/api"]);
      story
        .send(DocsMessage.Selected({ href: "/fr/docs/api" }))
        .emitted(DocsEvents.Selected({ href: "/fr/docs/api" }));
      expect(story.model).toEqual({ query: "personnalisé jeton", open: true });

      story.send(DocsMessage.Closed());
      expect(story.model).toEqual({ query: "", open: false });
      expect(
        docsSearchGroups(groups, story.model.query)[0]?.items.map(
          ({ id }) => id,
        ),
      ).toEqual(["/fr/docs", "/fr/docs/api"]);
    }),
);
