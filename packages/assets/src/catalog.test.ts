import { PgClient } from "@effect/sql-pg";
import { describe, expect, it } from "@effect/vitest";
import { Config, Effect } from "effect";
import { SqlClient } from "effect/sql";
import { makeAssetCatalog } from "./catalog.js";
import { migrateAssets } from "./migrations.js";
import migrateExtractionIdentity from "./migrations/0007_asset_extraction_identity.js";
import { makeRetrieval } from "./retrieval.js";

const database = PgClient.layerConfig({
  url: Config.Redacted("TEST_DATABASE_URL"),
  transformResultNames: Config.succeed((name) =>
    name.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()),
  ),
  transformJson: Config.succeed(false),
});

describe.skipIf(!process.env.TEST_DATABASE_URL)("Asset catalog", () => {
  it.effect(
    "keeps the currently searchable run when legacy filenames collide",
    () =>
      Effect.gen(function* () {
        yield* migrateAssets;
        const sql = yield* SqlClient.SqlClient;
        yield* sql.withTransaction(
          Effect.gen(function* () {
            // Shadow the migrated tables on this connection with the v6 shape.
            yield* sql`CREATE TEMP TABLE assets (LIKE public.assets, original_name text) ON COMMIT DROP`;
            yield* sql`CREATE TEMP TABLE asset_processings (
            LIKE public.asset_processings, filename text NOT NULL, PRIMARY KEY (id)
          ) ON COMMIT DROP`;
            yield* sql`CREATE UNIQUE INDEX asset_processings_reuse_idx
            ON asset_processings (asset_id, checksum, filename, mime_type, processor_version)`;
            yield* sql`CREATE TEMP TABLE asset_chunks (
            LIKE public.asset_chunks INCLUDING GENERATED,
            FOREIGN KEY (processing_id) REFERENCES asset_processings(id) ON DELETE CASCADE
          ) ON COMMIT DROP`;

            const assetId = "2c355790-b494-446d-b616-79fe98ba50bf";
            const currentId = "a81b28b6-b87a-48bb-99b4-f7885ab364bb";
            const alternateId = "34f898b6-aabc-460d-b39e-531c911cb42d";
            const chunkId = "c90de681-2940-41d2-85fc-3cc8746f213b";
            const alternateChunkId = "6431cd91-0f9f-4a78-8709-611983a706bd";
            yield* sql`INSERT INTO assets
            (id, organization_id, object_key, name, original_name, mime_type, byte_size, checksum, metadata, created_by, created_at, updated_at)
            VALUES (${assetId}, 'org', 'object', 'Renamed.txt', 'Original.txt', 'text/plain', 4, 'checksum', '{}', 'tester', now(), now())`;
            yield* sql`INSERT INTO asset_processings
            (id, asset_id, checksum, filename, mime_type, processor_version, status, content, content_byte_size, truncated, created_at)
            VALUES
              (${currentId}, ${assetId}, 'checksum', 'Original.txt', 'text/plain', 4, 'completed', 'text', 4, false, now() - interval '1 day'),
              (${alternateId}, ${assetId}, 'checksum', 'Renamed.txt', 'text/plain', 4, 'completed', 'text', 4, false, now())`;
            yield* sql`INSERT INTO asset_chunks
            (id, processing_id, ordinal, content, heading_path, byte_start, byte_end)
            VALUES (${chunkId}, ${currentId}, 0, 'text', '', 0, 4),
                   (${alternateChunkId}, ${alternateId}, 0, 'text', '', 0, 4)`;

            yield* migrateExtractionIdentity;
            expect(yield* sql`SELECT id FROM asset_processings`).toEqual([
              { id: currentId },
            ]);
            expect(yield* sql`SELECT id FROM asset_chunks`).toEqual([
              { id: chunkId },
            ]);
            const retrieval = yield* makeRetrieval({
              processorVersion: 4,
              startProcessing: () =>
                Effect.die("Migration must not trigger reprocessing"),
            });
            const result = yield* retrieval.searchChunks({
              organizationId: "org",
              assetId,
              language: "en",
              query: "text",
            });
            expect(result.hits).toMatchObject([{ id: chunkId }]);
          }),
        );
      }).pipe(Effect.provide(database)),
  );

  it.effect("renames a scoped asset without invalidating its text index", () =>
    Effect.gen(function* () {
      yield* migrateAssets;
      const sql = yield* SqlClient.SqlClient;
      const catalog = makeAssetCatalog(sql);
      const retrieval = yield* makeRetrieval({
        processorVersion: 1,
        startProcessing: () =>
          Effect.die("Rename must not trigger reprocessing"),
      });
      const organizationId = "asset-rename-test";
      const assetId = "11903638-c2b7-4f2a-b21e-839cbd87d79b";
      const processingId = "868c71aa-dc84-40a0-b94f-6e1b8e32d5b1";
      const chunkId = "e71969d1-dae7-4d01-af14-2fd68f19ebd6";
      const scope = { organizationId, assetId };
      yield* Effect.acquireRelease(
        sql`INSERT INTO assets (id, organization_id, object_key, name, mime_type, byte_size, checksum, created_by)
          VALUES (${assetId}, ${organizationId}, ${assetId}, 'Original.txt', 'text/plain', 4, 'checksum', 'tester')`,
        () =>
          sql`DELETE FROM assets WHERE id = ${assetId} AND organization_id = ${organizationId}`.pipe(
            Effect.orDie,
          ),
      );
      yield* sql`INSERT INTO asset_processings
        (id, asset_id, checksum, mime_type, processor_version, status, content, content_byte_size, truncated)
        VALUES (${processingId}, ${assetId}, 'checksum', 'text/plain', 1, 'completed', 'text', 4, false)`;
      yield* sql`INSERT INTO asset_chunks
        (id, processing_id, ordinal, content, heading_path, byte_start, byte_end)
        VALUES (${chunkId}, ${processingId}, 0, 'text', '', 0, 4)`;
      for (const [start, end] of [
        [-1, 4],
        [4, 3],
      ] as const) {
        const error = yield* Effect.flip(sql`INSERT INTO asset_chunks
          (processing_id, ordinal, content, heading_path, byte_start, byte_end)
          VALUES (${processingId}, 1, 'text', '', ${start}, ${end})`);
        expect(error.reason._tag).toBe("ConstraintError");
      }
      const search = { ...scope, query: "text", language: "en" } as const;
      const before = yield* retrieval.searchChunks(search);
      expect(before.hits).toMatchObject([{ id: chunkId }]);
      const denied = yield* Effect.flip(
        catalog.rename({
          ...scope,
          organizationId: "other-org",
          name: "Wrong.txt",
        }),
      );
      expect(denied._tag).toBe("AssetNotFound");

      yield* catalog.rename({ ...scope, name: "First rename.txt" });
      yield* catalog.rename({ ...scope, name: "  Final rename  " });
      const { items } = yield* catalog.query({
        organizationId,
        search: "final",
      });
      expect(items).toMatchObject([
        { id: assetId, name: "Final rename", objectKey: assetId },
      ]);
      expect(yield* retrieval.getOverview(scope)).toMatchObject({
        name: "Final rename",
        processingId,
        status: "completed",
        totalBytes: 4,
        totalChunks: 1,
      });
      expect(yield* retrieval.searchChunks(search)).toEqual(before);
      expect(
        yield* retrieval.readChunks({ ...scope, ids: [chunkId] }),
      ).toMatchObject({
        processingId,
        chunks: [{ id: chunkId, content: "text" }],
      });
    }).pipe(Effect.scoped, Effect.provide(database)),
  );
});
