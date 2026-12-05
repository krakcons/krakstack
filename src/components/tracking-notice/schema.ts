import { Schema } from "effect";

const Text = Schema.optional(Schema.String);
const Messages = Schema.Struct({
  preferences: Text,
  title: Text,
  description: Text,
  learnMore: Text,
  details: Text,
  essential: Text,
  privacy: Text,
  accept: Text,
  decline: Text,
  close: Text,
  blocked: Text,
  accepted: Text,
  declined: Text,
  pending: Text,
  error: Text,
}).annotate({ identifier: "TrackingNoticeMessages" });

export type TrackingNoticeMessages = {
  readonly [Key in keyof typeof Messages.Type]-?: string;
};

export const TrackingNoticePropsSchema = Schema.Struct({
  messages: Schema.optional(Messages),
  locale: Text,
  /** Link to an application-owned privacy page. */
  privacyHref: Text,
}).annotate({ identifier: "TrackingNoticeProps" });

export type TrackingNoticeProps = typeof TrackingNoticePropsSchema.Type;
