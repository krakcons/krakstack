import { Schema } from "effect";

export const PresenceTransitionPropsSchema = Schema.Struct({
  open: Schema.Boolean,
  duration: Schema.optional(Schema.Number),
  className: Schema.optional(Schema.String),
}).annotate({ identifier: "PresenceTransitionProps" });

export type PresenceTransitionProps = typeof PresenceTransitionPropsSchema.Type;
