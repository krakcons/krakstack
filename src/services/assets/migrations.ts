import { PgMigrator } from "@effect/sql-pg";
import { Effect } from "effect";
import { SqlClient } from "effect/sql";

import initialMigration from "./migrations/0001_assets.js";
import chunksMigration from "./migrations/0002_chunks.js";
import uploadPublicationsMigration from "./migrations/0003_upload_publications.js";
import uploadIntentsMigration from "./migrations/0004_upload_intents.js";
import uploadFinalizationMigration from "./migrations/0005_upload_finalization.js";
import assetOriginalNameMigration from "./migrations/0006_asset_original_name.js";
import assetExtractionIdentityMigration from "./migrations/0007_asset_extraction_identity.js";

export const assetMigrations = PgMigrator.fromRecord({
  "1_assets": initialMigration,
  "2_chunks": chunksMigration,
  "3_upload_publications": uploadPublicationsMigration,
  "4_upload_intents": uploadIntentsMigration,
  "5_upload_finalization": uploadFinalizationMigration,
  "6_asset_original_name": assetOriginalNameMigration,
  "7_asset_extraction_identity": assetExtractionIdentityMigration,
});

// No schema dump is requested, so layer startup needs only the SQL client.
const runMigrations = PgMigrator.make({});

export const migrateAssets = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql.withTransaction(
    Effect.gen(function* () {
      yield* sql`SELECT pg_advisory_xact_lock(478341933)`;
      yield* sql`SET LOCAL search_path TO public`;
      // Create explicitly: a missing-ledger probe can abort an outer transaction.
      yield* sql`CREATE TABLE IF NOT EXISTS public.asset_migrations (
      migration_id integer PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now(),
      name text NOT NULL
    )`;
      return yield* runMigrations({
        table: "asset_migrations",
        loader: assetMigrations,
      });
    }),
  );
});
