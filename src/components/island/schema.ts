import { Schema } from "effect";

const IslandMessages = Schema.Struct({
  loading: Schema.optionalKey(Schema.String),
  failed: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "IslandMessages" });

export const IslandCopyProps = Schema.Struct({
  locale: Schema.optionalKey(Schema.String),
  messages: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.UndefinedOr(IslandMessages)),
  ),
}).annotate({ identifier: "IslandCopyProps" });

export type IslandCopyProps = typeof IslandCopyProps.Type;
