import { Schema } from "effect";

export const IconifySearchResponse = Schema.Struct({
  icons: Schema.Array(Schema.String),
}).pipe(Schema.annotate({ identifier: "IconifySearchResponse" }));

const CountLabel = Schema.declare(
  (value): value is (count: number) => string => typeof value === "function",
);
const overrides = Schema.Struct({
  clear: Schema.optional(Schema.String),
  search: Schema.optional(Schema.String),
  selectMore: Schema.optional(Schema.String),
  selected: Schema.optional(CountLabel),
  browse: Schema.optional(Schema.String),
  empty: Schema.optional(Schema.String),
  searchPlaceholder: Schema.optional(Schema.String),
  searchPrompt: Schema.optional(Schema.String),
  select: Schema.optional(Schema.String),
}).annotate({ identifier: "IconInputMessageOverrides" });
export const IconInputPropsSchema = Schema.Struct({
  value: Schema.String,
  collection: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  id: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(overrides)),
  ),
}).annotate({ identifier: "IconInputProps" });
export type IconInputSharedProps = typeof IconInputPropsSchema.Type;
