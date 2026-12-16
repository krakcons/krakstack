import { PgMigrator } from "@effect/sql-pg";
import { Migrator } from "effect/sql";

import initialMigration from "./migrations/0001_initial";

export const migrations = Migrator.fromRecord({
  "1_initial": initialMigration,
});

export const migrate = PgMigrator.run({ loader: migrations });
