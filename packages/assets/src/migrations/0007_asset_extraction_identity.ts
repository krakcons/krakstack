import { Effect } from "effect";
import { SqlClient } from "effect/sql";

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  // Use the same table order as processing writes and keep the old key
  // closed to concurrent inserts until the replacement index is installed.
  yield* sql`LOCK TABLE assets, asset_processings, asset_chunks IN ACCESS EXCLUSIVE MODE`;
  yield* sql`ALTER TABLE asset_chunks ADD CONSTRAINT asset_chunks_byte_range_check
    CHECK (byte_start >= 0 AND byte_end >= byte_start)`;

  // Prefer the searchable run the old lookup would return, then another
  // searchable run, then any usable full text or in-flight work.
  yield* sql`WITH duplicates AS (
    SELECT asset_id, checksum, mime_type, processor_version
    FROM asset_processings
    GROUP BY asset_id, checksum, mime_type, processor_version
    HAVING count(*) > 1
  ), candidates AS (
    SELECT p.*,
      p.status = 'completed' AND p.truncated IS FALSE
        AND EXISTS (SELECT 1 FROM asset_chunks c WHERE c.processing_id = p.id) AS searchable,
      p.filename = coalesce(a.original_name, a.name) AS matched_filename
    FROM asset_processings p
    JOIN duplicates d USING (asset_id, checksum, mime_type, processor_version)
    JOIN assets a ON a.id = p.asset_id
  ), ranked AS (
    SELECT id, row_number() OVER (
      PARTITION BY asset_id, checksum, mime_type, processor_version
      ORDER BY (searchable AND matched_filename) DESC, searchable DESC,
        (status = 'completed' AND truncated IS FALSE AND content IS NOT NULL) DESC,
        (status = 'running') DESC, (status = 'pending') DESC,
        matched_filename DESC, created_at DESC, id DESC
    ) AS rank
    FROM candidates
  )
  DELETE FROM asset_processings p USING ranked r WHERE p.id = r.id AND r.rank > 1`;

  yield* sql`DROP INDEX asset_processings_reuse_idx`;
  yield* sql`CREATE UNIQUE INDEX asset_processings_reuse_idx
    ON asset_processings (asset_id, checksum, mime_type, processor_version)`;
  yield* sql`ALTER TABLE asset_processings DROP COLUMN filename`;
  yield* sql`ALTER TABLE assets DROP COLUMN original_name`;
});
