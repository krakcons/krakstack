import { Schema, Struct } from "effect";
import { choiceCardsClasses } from "./classes";

export const ChoiceCardOptionSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  description: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "ChoiceCardOption" });

export const ChoiceCardIconSchema = Schema.Array(
  Schema.Tuple([
    Schema.String,
    Schema.Record(
      Schema.String,
      Schema.UndefinedOr(Schema.Union([Schema.String, Schema.Number])),
    ),
  ]),
).annotate({ identifier: "ChoiceCardIcon" });
const HtmlOption = ChoiceCardOptionSchema.mapFields((fields) => ({
  ...fields,
  icon: Schema.optional(ChoiceCardIconSchema),
}));
export type ChoiceCardHtmlOption = typeof HtmlOption.Type;
const base = {
  name: Schema.String,
  label: Schema.String,
  description: Schema.optional(Schema.String),
  error: Schema.optional(Schema.String),
  options: Schema.Array(HtmlOption),
  disabled: Schema.optional(Schema.Boolean),
  className: Schema.optional(Schema.String),
  containerClassName: Schema.optional(Schema.String),
};
const ChoiceCardsClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(choiceCardsClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "ChoiceCardsClassesOverrides" });

export type ChoiceCardsClassesOverrides =
  typeof ChoiceCardsClassesOverridesSchema.Type;

export const ChoiceCardsSinglePropsSchema = Schema.Struct({
  classes: Schema.optional(ChoiceCardsClassesOverridesSchema),
  ...base,
  mode: Schema.Literal("single"),
  value: Schema.NullOr(Schema.String),
  required: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "ChoiceCardsSingleProps" });
export const ChoiceCardsMultiplePropsSchema = Schema.Struct({
  classes: Schema.optional(ChoiceCardsClassesOverridesSchema),
  ...base,
  mode: Schema.Literal("multiple"),
  value: Schema.Array(Schema.String),
  required: Schema.optional(Schema.Never),
}).annotate({ identifier: "ChoiceCardsMultipleProps" });
export const ChoiceCardsPropsSchema = Schema.Union([
  ChoiceCardsSinglePropsSchema,
  ChoiceCardsMultiplePropsSchema,
]).annotate({ identifier: "ChoiceCardsProps" });
export type ChoiceCardsSharedProps = typeof ChoiceCardsPropsSchema.Type;
export type ChoiceCardOptionShared = typeof ChoiceCardOptionSchema.Type;
