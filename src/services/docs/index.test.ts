import { NodeFileSystem } from "@effect/platform-node";
import { expect, it } from "@effect/vitest";
import { Effect, FileSystem, Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApi, HttpApiBuilder, OpenApi } from "effect/http-api";
import { DocsApiGroup } from "./api.group";
import { Docs } from "./index";

const Api = HttpApi.make("TestApi").add(DocsApiGroup).prefix("/api");

it("includes documentation operations in the root OpenAPI reference", () => {
  const spec = OpenApi.fromApi(Api);
  expect(spec.tags).toContainEqual(
    expect.objectContaining({ name: "Docs", description: expect.any(String) }),
  );
  for (const endpoint of ["document", "navigation", "search", "search-index"]) {
    expect(spec.paths[`/api/docs/${endpoint}`]?.get).toMatchObject({
      tags: ["Docs"],
      summary: expect.any(String),
      description: expect.any(String),
    });
  }
});

it.effect(
  "indexes localized Markdown and serves search without returning page bodies",
  () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const contentDir = yield* fs.makeTempDirectoryScoped();
      yield* fs.makeDirectory(`${contentDir}/fr/sites`, { recursive: true });
      yield* fs.writeFileString(
        `${contentDir}/fr/sites/template.md`,
        `---
title: Modèle
description: Application de référence
section: getting-started
order: 1
legacySlugs: [starter]
---

# Modèle

## Configuration

Un jeton personnalisé.
`,
      );
      const service = Docs.layer({ contentDir });
      const result = yield* Docs.use((docs) =>
        docs.document("fr", "starter"),
      ).pipe(Effect.provide(service));
      expect(result.page?.path).toBe("/docs/sites/template");
      expect(result.redirectTo).toBe("/docs/sites/template");
      expect(result.page?.headings).toEqual([
        { depth: 2, id: "configuration", title: "Configuration" },
      ]);
      expect(result.page?.rawPath).toBe("/content/fr/sites/template.md");
      const web = HttpRouter.toWebHandler(
        HttpApiBuilder.layer(Api).pipe(
          Layer.provide(HttpApiBuilder.group(Api, "docs", Docs.apiHandlers)),
          Layer.provide(service),
          Layer.provide(NodeFileSystem.layer),
          Layer.provide(HttpServer.layerServices),
        ),
        { disableLogger: true },
      );
      yield* Effect.addFinalizer(() => Effect.promise(web.dispose));
      const document = yield* Effect.promise(() =>
        web.handler(
          new Request(
            "http://localhost/api/docs/document?locale=fr&slug=sites%2Ftemplate",
          ),
        ),
      );
      expect(document.status).toBe(200);
      expect(yield* Effect.promise(() => document.json())).toEqual({
        page: result.page,
        links: result.links,
      });
      const alias = yield* Effect.promise(() =>
        web.handler(
          new Request(
            "http://localhost/api/docs/document?locale=fr&slug=starter",
          ),
        ),
      );
      expect(alias.status).toBe(200);
      expect(yield* Effect.promise(() => alias.json())).toEqual(result);
      for (const slug of ["missing", "Invalid Slug"]) {
        const missing = yield* Effect.promise(() =>
          web.handler(
            new Request(
              `http://localhost/api/docs/document?locale=fr&slug=${encodeURIComponent(slug)}`,
            ),
          ),
        );
        expect(missing.status).toBe(200);
        expect(yield* Effect.promise(() => missing.json())).toEqual({
          page: null,
          links: result.links,
        });
      }
      const search = (locale: string) =>
        Effect.promise(() =>
          web.handler(
            new Request(
              `http://localhost/api/docs/search?locale=${locale}&q=jeton+personnalise`,
            ),
          ),
        );
      const fr = yield* search("fr");
      expect(fr.status).toBe(200);
      expect(yield* Effect.promise(() => fr.json())).toEqual(result.links);
      const en = yield* search("en");
      expect(yield* Effect.promise(() => en.json())).toEqual([]);
      for (const locale of ["en", "fr"]) {
        const response = yield* Effect.promise(() =>
          web.handler(
            new Request(
              `http://localhost/api/docs/search-index?locale=${locale}`,
            ),
          ),
        );
        expect(response.status).toBe(200);
        expect(response.headers.get("cache-control")).toBe(
          "public, max-age=300",
        );
        expect(yield* Effect.promise(() => response.json())).toEqual(
          locale === "en"
            ? []
            : [
                {
                  link: result.links[0],
                  title: "modele",
                  text: expect.stringContaining("jeton personnalise"),
                },
              ],
        );
      }
    }).pipe(Effect.provide(NodeFileSystem.layer)),
);

it.effect(
  "returns a localized redirect for the explicit introduction slug",
  () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const contentDir = yield* fs.makeTempDirectoryScoped();
      yield* fs.makeDirectory(`${contentDir}/fr`);
      yield* fs.writeFileString(
        `${contentDir}/fr/introduction.md`,
        "---\ntitle: Introduction\ndescription: Bienvenue\nsection: guides\norder: 1\n---\n\nBienvenue.",
      );
      yield* Docs.use((docs) =>
        Effect.gen(function* () {
          const home = yield* docs.document("fr");
          expect(home.page?.path).toBe("/fr/docs");
          expect(home.redirectTo).toBeUndefined();
          const introduction = yield* docs.document("fr", "introduction");
          expect(introduction.redirectTo).toBe("/fr/docs");
        }),
      ).pipe(
        Effect.provide(
          Docs.layer({
            contentDir,
            href: (path, locale) => `/${locale}${path}`,
          }),
        ),
      );
    }).pipe(Effect.provide(NodeFileSystem.layer)),
);
