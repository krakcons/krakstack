import { Predicate, Schema } from "effect";

export const AnimatedNumberPropsSchema = Schema.Struct({
  value: Schema.Number,
  duration: Schema.optional(Schema.Number),
  format: Schema.optional(
    Schema.declare<Intl.NumberFormatOptions>(
      (value): value is Intl.NumberFormatOptions => Predicate.isObject(value),
    ),
  ),
  locale: Schema.optional(Schema.String),
  className: Schema.optional(Schema.String),
}).annotate({ identifier: "AnimatedNumberProps" });

export type AnimatedNumberProps = typeof AnimatedNumberPropsSchema.Type;
