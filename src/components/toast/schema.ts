import { Schema, Struct } from "effect";
import { toastClasses } from "./classes";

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
const ToastClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(toastClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "ToastClassesOverrides" });

export type ToastClassesOverrides = typeof ToastClassesOverridesSchema.Type;

export const ToastSharedPropsSchema = Schema.Struct({
  classes: Schema.optional(ToastClassesOverridesSchema),
  position: Schema.optional(ToastPositionSchema),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(Overrides)),
  ),
  classNames: Schema.optional(ClassNames),
}).annotate({ identifier: "ToastSharedProps" });
export type ToastSharedProps = typeof ToastSharedPropsSchema.Type;
