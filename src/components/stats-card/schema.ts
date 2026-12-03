import { Schema } from "effect";

export const StatsCardPropsSchema = Schema.Struct({
  title: Schema.String,
  value: Schema.Union([Schema.String, Schema.Number]),
  description: Schema.String,
  className: Schema.optional(Schema.String),
  size: Schema.optional(Schema.Literals(["default", "sm"])),
  valueClassName: Schema.optional(Schema.String),
}).annotate({ identifier: "StatsCardProps" });

export type StatsCardProps = typeof StatsCardPropsSchema.Type;
