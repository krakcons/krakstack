import { Schema } from "effect";

export const QRCodePropsSchema = Schema.Struct({
  value: Schema.Union([
    Schema.String,
    Schema.Redacted(Schema.String, { disallowJsonEncode: true }),
  ]),
  label: Schema.NonEmptyString,
  size: Schema.optionalKey(Schema.Int.check(Schema.isGreaterThan(0))),
  className: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "QRCodeProps" });

export type QRCodeProps = typeof QRCodePropsSchema.Type;

export class QRCodeCapacityError extends Schema.TaggedError<QRCodeCapacityError>()(
  "QRCodeCapacityError",
  { maxBytes: Schema.Int },
) {}
