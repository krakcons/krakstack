import { DateTime, Option, Schema, Struct } from "effect";
import { dateInputClasses } from "./classes";

const DateInputClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(dateInputClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "DateInputClassesOverrides" });

export type DateInputClassesOverrides =
  typeof DateInputClassesOverridesSchema.Type;

export const DateInputPropsSchema = Schema.Struct({
  classes: Schema.optional(DateInputClassesOverridesSchema),
  value: Schema.String,
  min: Schema.optional(Schema.String),
  max: Schema.optional(Schema.String),
  label: Schema.optional(Schema.String),
  name: Schema.optional(Schema.String),
  required: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
  readOnly: Schema.optional(Schema.Boolean),
  clearable: Schema.optional(Schema.Boolean),
  description: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  timeZone: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(
      Schema.String,
      Schema.Struct({
        label: Schema.optional(Schema.String),
        open: Schema.optional(Schema.String),
        clear: Schema.optional(Schema.String),
        invalid: Schema.optional(Schema.String),
        outOfRange: Schema.optional(Schema.String),
        invalidRange: Schema.optional(Schema.String),
      }).annotate({ identifier: "DateInputMessageOverrides" }),
    ),
  ),
  className: Schema.optional(Schema.String),
  inputClassName: Schema.optional(Schema.String),
  actionClassName: Schema.optional(Schema.String),
  contentClassName: Schema.optional(Schema.String),
  calendarClassName: Schema.optional(Schema.String),
}).annotate({ identifier: "DateInputProps" });

export type DateInputSharedProps = typeof DateInputPropsSchema.Type;
export type DateInputMessages = Required<
  NonNullable<DateInputSharedProps["messages"]>[string]
>;

/** A calendar date, not a timestamp. UTC is only used to validate and display its parts. */
const toUtcMidnight = (value: string) => DateTime.make(`${value}T00:00:00.000Z`);

export const DateOnlySchema = Schema.String.check(
  Schema.isPattern(/^(?!0000)\d{4}-\d{2}-\d{2}$/),
  Schema.makeFilter((value) => {
    return Option.exists(
      toUtcMidnight(value),
      (date) => DateTime.formatIso(date).slice(0, 10) === value,
    );
  }),
).annotate({ identifier: "DateOnly" });

const decodeDateOnly = Schema.decodeUnknownOption(DateOnlySchema);
export const parseDateOnlyUtc = (value: string) =>
  Option.getOrUndefined(Option.flatMap(decodeDateOnly(value), toUtcMidnight));

export const parseDateOnly = (value: string): Date | undefined => {
  const date = parseDateOnlyUtc(value);
  return date && DateTime.toDateUtc(date);
};

export const getDateInputState = ({
  value,
  min,
  max,
}: {
  value: string;
  min?: string;
  max?: string;
}) => {
  if (
    (min !== undefined && !parseDateOnly(min)) ||
    (max !== undefined && !parseDateOnly(max)) ||
    (min && max && min > max)
  )
    return "invalid-range";
  if (!value) return "empty";
  if (!parseDateOnly(value)) return "invalid";
  if ((min && value < min) || (max && value > max)) return "out-of-range";
  return "valid";
};
