import { Schema } from "effect";

const Copy = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  stay: Schema.String,
  leave: Schema.String,
});

export type UnsavedChangesGuardMessages = typeof Copy.Type;

export const UnsavedChangesGuardPropsSchema = Schema.Struct({
  dirty: Schema.Boolean,
  enabled: Schema.optional(Schema.Boolean),
  protectBeforeUnload: Schema.optional(Schema.Boolean),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(
      Schema.String,
      Schema.UndefinedOr(
        Copy.mapFields((fields) => ({
          title: Schema.optional(fields.title),
          description: Schema.optional(fields.description),
          stay: Schema.optional(fields.stay),
          leave: Schema.optional(fields.leave),
        })),
      ),
    ),
  ),
  className: Schema.optional(Schema.String),
}).annotate({ identifier: "UnsavedChangesGuardProps" });

export type UnsavedChangesGuardProps =
  typeof UnsavedChangesGuardPropsSchema.Type;

export const UnsavedChangesGuardHtmlPropsSchema = Schema.Struct({
  ...UnsavedChangesGuardPropsSchema.fields,
  // An opaque identity for the host's suspended transition, not a destination URL.
  transitionId: Schema.optional(Schema.String),
}).annotate({ identifier: "UnsavedChangesGuardHtmlProps" });
