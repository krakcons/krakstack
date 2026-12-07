import { Effect } from "effect";
import { SqlClient } from "effect/sql";

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  // Existing intents already required scanning.
  yield* sql`ALTER TABLE asset_upload_intents
    ADD COLUMN malware_required boolean NOT NULL DEFAULT true,
    ADD COLUMN phase text NOT NULL DEFAULT 'verifying'
      CHECK (phase IN ('verifying', 'scanning-malware'))`;
});
