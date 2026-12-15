import { Effect } from "effect";
import { SqlClient } from "effect/sql";

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`CREATE TABLE asset_upload_intents (
    upload_token uuid PRIMARY KEY,
    organization_id text NOT NULL,
    actor_id text NOT NULL,
    payload jsonb NOT NULL,
    expires_at timestamptz NOT NULL DEFAULT now() + interval '24 hours'
  )`;
  yield* sql`CREATE INDEX asset_upload_intents_expiry ON asset_upload_intents (expires_at)`;
});
