import { describe, expect, it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { Query } from "effect/ui";

import { AssetsClient } from "./client.js";
import {
  assetLibraryLayer,
  deleteAssets,
  fileMimeType,
  publishAsset,
  uploadAsset,
} from "./commands.js";
import { AssetList } from "./queries.js";

const sse = (...states: object[]) =>
  new Response(
    states.map((state) => `data: ${JSON.stringify(state)}\n\n`).join(""),
    {
      headers: { "content-type": "text/event-stream" },
    },
  );

it.effect(
  "streams finalization progress and finishes without polling the asset",
  () =>
    Effect.gen(function* () {
      const assetId = "6f0dac0c-af27-4830-ba7a-24110ef16a0a";
      const pending = { assetId, uploadStatus: "pending", phase: "verifying" };
      const paths: string[] = [];
      let malwareChecks = 0;
      const result = yield* publishAsset({ assetId }, () => {
        malwareChecks++;
      }).pipe(
        Effect.provide(
          AssetsClient.layer({ baseUrl: "https://app.example.test" }).pipe(
            Layer.provide(
              Layer.succeed(
                HttpClient.HttpClient,
                HttpClient.make((request) =>
                  Effect.sync(() => {
                    const path = new URL(request.url).pathname;
                    paths.push(`${request.method} ${path}`);
                    const response = sse(
                      pending,
                      { ...pending, phase: "scanning-malware" },
                      { assetId, uploadStatus: "published" },
                    );
                    return HttpClientResponse.fromWeb(request, response);
                  }),
                ),
              ),
            ),
            Layer.merge(Query.layer()),
          ),
        ),
      );
      expect(result.uploadStatus).toBe("published");
      expect(malwareChecks).toBe(1);
      expect(paths).toEqual([`POST /api/assets/${assetId}/complete`]);
    }),
);

it.effect(
  "refreshes after publication and after an ambiguous delete failure",
  () =>
    Effect.gen(function* () {
      const assetId = "6f0dac0c-af27-4830-ba7a-24110ef16a0a";
      let reads = 0;
      let uploadStatus = "rejected";
      const layer = assetLibraryLayer.pipe(
        Layer.provideMerge(
          AssetsClient.layer({ baseUrl: "https://app.example.test" }),
        ),
        Layer.provide(
          Layer.succeed(
            HttpClient.HttpClient,
            HttpClient.make((request) =>
              Effect.sync(() =>
                HttpClientResponse.fromWeb(
                  request,
                  request.method === "DELETE"
                    ? new Response(null, { status: 500 })
                    : request.method === "POST"
                      ? sse({ assetId, uploadStatus })
                      : Response.json({
                          items: [],
                          stats: {
                            assetCount: ++reads,
                            storageUsedBytes: 0,
                          },
                        }),
                ),
              ),
            ),
          ),
        ),
        Layer.merge(Query.layer()),
      );
      yield* Effect.gen(function* () {
        const args = { scopeKey: "actor:org", showFiles: true };
        const original = yield* AssetList.get(args);
        yield* publishAsset({ assetId });
        expect(yield* AssetList.get(args)).toEqual(original);
        uploadStatus = "published";
        yield* publishAsset({ assetId });
        expect((yield* AssetList.get(args)).stats.assetCount).toBe(2);
        yield* Effect.flip(deleteAssets([assetId]));
        expect((yield* AssetList.get(args)).stats.assetCount).toBe(3);
      }).pipe(Effect.provide(layer));
    }),
);

describe("fileMimeType", () => {
  it.each([
    ["sample.json", "text/plain", "application/json"],
    ["sample.md", "application/octet-stream", "text/markdown"],
    ["sample.txt", "application/octet-stream", "text/plain"],
    ["export.zip", "", "application/zip"],
    ["export.ZIP", "application/x-zip-compressed", "application/zip"],
  ])("uses the canonical MIME type for %s", (name, type, expected) => {
    expect(fileMimeType({ name, type })).toBe(expected);
  });

  it("keeps the browser MIME type for extensions without a canonical mapping", () => {
    expect(fileMimeType({ name: "sample.pdf", type: "application/pdf" })).toBe(
      "application/pdf",
    );
  });

  it.each(["sample.constructor", "sample.__proto__", "json"])(
    "does not treat %s as a known extension",
    (name) => {
      expect(fileMimeType({ name, type: "text/plain" })).toBe("text/plain");
    },
  );
});

it.effect(
  "rejects oversized files before reading them or calling the API",
  () =>
    Effect.gen(function* () {
      let reads = 0;
      class OversizedFile extends File {
        override get size() {
          return 100 * 1024 * 1024 + 1;
        }
        override arrayBuffer() {
          reads++;
          return super.arrayBuffer();
        }
      }
      const error = yield* uploadAsset(
        new OversizedFile([], "sample.pdf"),
        () => {},
      ).pipe(
        Effect.provide(
          AssetsClient.layer().pipe(
            Layer.provide(
              Layer.succeed(
                HttpClient.HttpClient,
                HttpClient.make(() =>
                  Effect.die("Oversized uploads must not call the API"),
                ),
              ),
            ),
          ),
        ),
        Effect.flip,
      );
      expect(error._tag).toBe("SchemaError");
      expect(reads).toBe(0);
    }),
);
