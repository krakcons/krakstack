import { Predicate, Schema, Struct } from "effect";
import { animatedListClasses } from "./classes";

const Position = Schema.declare<
  (label: string, position: number, total: number) => string
>(
  (
    value,
  ): value is (label: string, position: number, total: number) => string =>
    Predicate.isFunction(value),
);
const MessageOverrides = Schema.Struct({
  reorder: Schema.optional(Schema.String),
  instructions: Schema.optional(Schema.String),
  position: Schema.optional(Position),
});

const AnimatedListClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(animatedListClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "AnimatedListClassesOverrides" });

export type AnimatedListClassesOverrides =
  typeof AnimatedListClassesOverridesSchema.Type;

export const AnimatedListPropsSchema = Schema.Struct({
  classes: Schema.optional(AnimatedListClassesOverridesSchema),
  duration: Schema.optional(Schema.Number),
  className: Schema.optional(Schema.String),
  itemClassName: Schema.optional(Schema.String),
  label: Schema.optional(Schema.String),
  dragOverflow: Schema.optional(Schema.Number),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(MessageOverrides)),
  ),
}).annotate({ identifier: "AnimatedListProps" });

export type AnimatedListSharedProps = typeof AnimatedListPropsSchema.Type;

export const AnimatedListRow = Schema.Struct({
  key: Schema.String,
  label: Schema.optional(Schema.String),
}).annotate({ identifier: "AnimatedListRow" });
export type AnimatedListRow = typeof AnimatedListRow.Type;

export const AnimatedListModelProps = Schema.Struct({
  ...AnimatedListPropsSchema.fields,
  items: Schema.Array(AnimatedListRow),
  reorderable: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "AnimatedListModelProps" });
export type AnimatedListModelProps = typeof AnimatedListModelProps.Type;
