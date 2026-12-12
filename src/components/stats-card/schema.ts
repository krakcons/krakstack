import { Schema, Struct } from "effect";
import { statsCardClasses } from "./classes";

const StatsCardClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(statsCardClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "StatsCardClassesOverrides" });

export type StatsCardClassesOverrides =
  typeof StatsCardClassesOverridesSchema.Type;

export const StatsCardPropsSchema = Schema.Struct({
  classes: Schema.optional(StatsCardClassesOverridesSchema),
  title: Schema.String,
  value: Schema.Union([Schema.String, Schema.Number]),
  description: Schema.optional(Schema.String),
  className: Schema.optional(Schema.String),
  size: Schema.optional(Schema.Literals(["default", "sm"])),
  active: Schema.optional(Schema.Boolean),
  // Compatibility for tabs that haven't migrated to StatsCardGroup.
  variant: Schema.optional(Schema.Literals(["card", "embedded"])),
  valueClassName: Schema.optional(Schema.String),
}).annotate({ identifier: "StatsCardProps" });

export type StatsCardProps = typeof StatsCardPropsSchema.Type;

export const StatsCardGroupPropsSchema = Schema.Struct({
  attached: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "StatsCardGroupProps" });

export type StatsCardGroupProps = typeof StatsCardGroupPropsSchema.Type;
