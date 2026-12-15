import { Effect } from "effect";
import { SqlClient } from "effect/sql";

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  // Preserve the filename used to extract and identify indexed text on rename.
  yield* sql`ALTER TABLE assets ADD COLUMN original_name text`;
});
