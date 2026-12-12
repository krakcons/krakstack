import { Schema } from "effect";

const Variant = Schema.Literals([
  "geometric",
  "pixel",
  "rings",
  "user",
  "bot",
  "face",
]);

export const IdenticonPropsSchema = Schema.Struct({
  seed: Schema.String,
  variant: Schema.optionalKey(Variant),
  animated: Schema.optionalKey(Schema.Boolean),
  size: Schema.optionalKey(Schema.Int.check(Schema.isGreaterThan(0))),
  label: Schema.optionalKey(Schema.NonEmptyString),
  className: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "IdenticonProps" });

export type IdenticonProps = typeof IdenticonPropsSchema.Type;
export type IdenticonVariant = typeof Variant.Type;
