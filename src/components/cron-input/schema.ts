import { Cron, Result, Schema, Struct } from "effect";
import { cronInputClasses } from "./classes";

const CronInputClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(cronInputClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "CronInputClassesOverrides" });

export type CronInputClassesOverrides =
  typeof CronInputClassesOverridesSchema.Type;

export const CronInputPropsSchema = Schema.Struct({
  classes: Schema.optional(CronInputClassesOverridesSchema),
  value: Schema.String,
  timeZone: Schema.String,
  referenceTime: Schema.Date,
  locale: Schema.optional(Schema.String),
  label: Schema.optional(Schema.String),
  name: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  className: Schema.optional(Schema.String),
  inputClassName: Schema.optional(Schema.String),
}).annotate({ identifier: "CronInputProps" });

export type CronInputSharedProps = typeof CronInputPropsSchema.Type;

const acceptsField = (token: string, index: number) => {
  const fields = ["*", "*", "*", "*", "*"];
  fields[index] = token;
  return Result.isSuccess(Cron.parse(fields.join(" ")));
};

/** The active field may be unfinished, but must still be completable. */
export const CronDraftSchema = Schema.Struct({
  text: Schema.String.check(
    Schema.isPattern(/^[\d*/,\- ]*$/),
    Schema.isMaxLength(150),
  ),
  cursor: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
})
  .check(
    Schema.makeFilter(({ text, cursor }) => {
      if (!text) return true;
      const fields = text.split(" ");
      if (fields.length > 5) return false;
      const active = text.slice(0, cursor).split(" ").length - 1;
      return fields.every((token, index) => {
        if (acceptsField(token, index)) return true;
        if (index !== active || /\/0+$/.test(token)) return false;
        if (!token) return index === fields.length - 1;
        // Ask the cron parser, rather than duplicating its range/list/step grammar.
        // This permits drafts such as */ and 5-1 (which can become 5-15).
        return Array.from({ length: 60 }, (_, number) => String(number))
          .concat("*")
          .some((suffix) => acceptsField(`${token}${suffix}`, index));
      });
    }),
  )
  .annotate({ identifier: "CronDraft" });

export const normalizeCronSpacing = (text: string) =>
  text.replace(/\s+/g, " ").trimStart();

export const formatCronDraft = (
  text: string,
  cursor = text.length,
): string | null => {
  const normalized = normalizeCronSpacing(text);
  const normalizedCursor = normalizeCronSpacing(text.slice(0, cursor)).length;
  return Schema.is(CronDraftSchema)({
    text: normalized,
    cursor: normalizedCursor,
  })
    ? normalized
    : null;
};
