import { Schema, Struct } from "effect";
import { timezoneInputClasses } from "./classes";

export const TimeZoneIdSchema = Schema.NonEmptyString.pipe(
  Schema.check(
    Schema.makeFilter((value) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: value });
        return true;
      } catch {
        return "Expected a runtime-supported time-zone identifier";
      }
    }),
  ),
).annotate({ identifier: "TimeZoneId" });

export const TimeZoneReferenceDateSchema = Schema.Date.pipe(
  Schema.check(
    Schema.makeFilter(
      (value) =>
        Number.isFinite(value.getTime()) || "Expected a valid reference date",
    ),
  ),
).annotate({ identifier: "TimeZoneReferenceDate" });

export const isTimeZoneId = Schema.is(TimeZoneIdSchema);
export const isTimeZoneReferenceDate = Schema.is(TimeZoneReferenceDateSchema);

export const TimeZoneContinentFilterSchema = Schema.Literals([
  "all",
  "north-america",
  "south-america",
  "europe",
  "africa",
  "asia",
  "oceania",
  "antarctica",
]).annotate({ identifier: "TimeZoneContinentFilter" });
export type TimeZoneContinentFilter = typeof TimeZoneContinentFilterSchema.Type;
export type TimeZoneContinent = Exclude<TimeZoneContinentFilter, "all">;
export const isTimeZoneContinentFilter = Schema.is(
  TimeZoneContinentFilterSchema,
);

const DurationLabel = Schema.declare(
  (value): value is (duration: string) => string => typeof value === "function",
);
const overrides = Schema.Struct({
  label: Schema.optional(Schema.String),
  placeholder: Schema.optional(Schema.String),
  search: Schema.optional(Schema.String),
  empty: Schema.optional(Schema.String),
  clear: Schema.optional(Schema.String),
  yourTime: Schema.optional(Schema.String),
  comparisonTime: Schema.optional(Schema.String),
  selectedTime: Schema.optional(Schema.String),
  useLocal: Schema.optional(Schema.String),
  unavailable: Schema.optional(Schema.String),
  invalid: Schema.optional(Schema.String),
  invalidReference: Schema.optional(Schema.String),
  same: Schema.optional(Schema.String),
  ahead: Schema.optional(DurationLabel),
  behind: Schema.optional(DurationLabel),
}).annotate({ identifier: "TimezoneSelectMessageOverrides" });
const TimezoneInputClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(timezoneInputClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "TimezoneInputClassesOverrides" });

export type TimezoneInputClassesOverrides =
  typeof TimezoneInputClassesOverridesSchema.Type;

export const TimezoneSelectPropsSchema = Schema.Struct({
  classes: Schema.optional(TimezoneInputClassesOverridesSchema),
  value: Schema.NullOr(Schema.String),
  label: Schema.optional(Schema.String),
  continent: Schema.optional(TimeZoneContinentFilterSchema),
  comparisonTimeZone: Schema.optional(Schema.NullOr(Schema.String)),
  referenceTime: Schema.optional(Schema.instanceOf(Date)),
  name: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  className: Schema.optional(Schema.String),
  contentClassName: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(overrides)),
  ),
}).annotate({ identifier: "TimezoneSelectProps" });
export type TimezoneSelectSharedProps = typeof TimezoneSelectPropsSchema.Type;
