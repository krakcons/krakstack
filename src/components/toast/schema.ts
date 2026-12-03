import { Schema } from "effect";

export const ToastPositionSchema = Schema.Literals([
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
]);
export type ToastPosition = typeof ToastPositionSchema.Type;
const ToastCopy = Schema.Struct({
  notifications: Schema.String,
  dismiss: Schema.String,
});
export type ToastMessages = typeof ToastCopy.Type;
const Overrides = Schema.Struct({
  notifications: Schema.optional(Schema.String),
  dismiss: Schema.optional(Schema.String),
});
const ClassNames = Schema.Record(
  Schema.Literals([
    "viewport",
    "toast",
    "content",
    "icon",
    "body",
    "title",
    "description",
    "action",
    "close",
  ]),
  Schema.optionalKey(Schema.String),
);
export type ToastClassNames = typeof ClassNames.Type;
export const ToastSharedPropsSchema = Schema.Struct({
  position: Schema.optional(ToastPositionSchema),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(Overrides)),
  ),
  classNames: Schema.optional(ClassNames),
}).annotate({ identifier: "ToastSharedProps" });
export type ToastSharedProps = typeof ToastSharedPropsSchema.Type;
