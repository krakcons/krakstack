import { expect, it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { Query } from "effect/ui";
import { AssetsClient } from "./client.js";
import { AssetList, assetListArgs, assetListLayer } from "./queries.js";

const clientLayer = AssetsClient.layer({ baseUrl: "https://app.example.test" });

it.effect("keys the library by auth scope and sends only listing filters", () =>
  Effect.gen(function* () {
    const urls: string[] = [];
    const file = "/api/assets/6f0dac0c-af27-4830-ba7a-24110ef16a0a/file";
    const date = new Date("2026-12-05");
    const transport = Layer.succeed(
      HttpClient.HttpClient,
      HttpClient.make((request, url) =>
        Effect.sync(() => {
          urls.push(url.href);
          return HttpClientResponse.fromWeb(
            request,
            Response.json({
              items: [
                {
                  id: "6f0dac0c-af27-4830-ba7a-24110ef16a0a",
                  name: `Logo ${urls.length}.png`,
                  mimeType: "image/png",
                  byteSize: 42,
                  createdAt: date.toISOString(),
                  updatedAt: date.toISOString(),
                  url: file,
                },
              ],
              stats: { assetCount: 12, storageUsedBytes: 500 },
            }),
          );
        }),
      ),
    );
    const layer = assetListLayer.pipe(
      Layer.provide(clientLayer),
      Layer.provide(transport),
      Layer.merge(Query.layer()),
    );
    yield* Effect.gen(function* () {
      const query = {
        search: "a & b",
        kind: "image",
      } as const;
      const first = { ...query, scopeKey: "actor:org-a", showFiles: true };
      expect(assetListArgs("actor:org-a", ["read"], query)).toBeUndefined();
      expect(assetListArgs("actor:org-a", ["list", "read"], query)).toEqual(
        first,
      );
      const page = yield* AssetList.get(first);
      expect(page.items[0]?.createdAt).toEqual(date);
      expect(page.items[0]?.url).toBe(file);
      expect(page.stats).toEqual({ assetCount: 12, storageUsedBytes: 500 });
      expect(yield* AssetList.get(first)).toEqual(page);
      expect(urls).toHaveLength(1);
      const other = yield* AssetList.get({
        ...first,
        scopeKey: "actor:org-b",
      });
      expect(other.items[0]?.name).toBe("Logo 2.png");
      const metadataOnly = yield* AssetList.get({
        ...first,
        showFiles: false,
      });
      expect(metadataOnly.items[0]).not.toHaveProperty("url");
      expect(urls).toHaveLength(3);
      for (const href of urls) {
        const url = new URL(href);
        expect(url.pathname).toBe("/api/assets");
        expect(Object.fromEntries(url.searchParams)).toEqual({
          search: "a & b",
          kind: "image",
        });
      }
    }).pipe(Effect.provide(layer));
  }),
);

it.effect("preserves the server's permission denial as a query error", () =>
  Effect.gen(function* () {
    const transport = Layer.succeed(
      HttpClient.HttpClient,
      HttpClient.make((request) =>
        Effect.succeed(
          HttpClientResponse.fromWeb(
            request,
            Response.json({ _tag: "Forbidden" }, { status: 403 }),
          ),
        ),
      ),
    );
    const error = yield* AssetList.get({
      scopeKey: "actor:org",
      showFiles: true,
    }).pipe(
      Effect.provide(
        assetListLayer.pipe(
          Layer.provide(clientLayer),
          Layer.provide(transport),
          Layer.merge(Query.layer()),
        ),
      ),
      Effect.flip,
    );
    expect(error).toBe("forbidden");
  }),
);
