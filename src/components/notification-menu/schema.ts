import { Schema, Struct } from "effect";
import { notificationMenuClasses } from "./classes";

export const NotificationMenuTab = Schema.Literals(["inbox", "archive"]);
const DateLike = Schema.Union([Schema.Date, Schema.String]);
export const NotificationRecordSchema = Schema.Struct({
  id: Schema.String,
  createdAt: Schema.optional(DateLike),
  readAt: Schema.optional(Schema.NullOr(DateLike)),
  archivedAt: Schema.optional(Schema.NullOr(DateLike)),
  href: Schema.optional(Schema.String),
  timestampLabel: Schema.optional(Schema.String),
}).annotate({ identifier: "NotificationRecord" });
const NotificationItemSchema = Schema.Struct({
  ...NotificationRecordSchema.fields,
  title: Schema.String,
  description: Schema.optional(Schema.String),
}).annotate({ identifier: "NotificationItem" });
export type NotificationRecord = typeof NotificationRecordSchema.Type;
export type NotificationTextItem = typeof NotificationItemSchema.Type;

const NotificationMenuClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(notificationMenuClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "NotificationMenuClassesOverrides" });

export type NotificationMenuClassesOverrides =
  typeof NotificationMenuClassesOverridesSchema.Type;

export const NotificationMenuSharedPropsSchema = Schema.Struct({
  classes: Schema.optional(NotificationMenuClassesOverridesSchema),
  className: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  open: Schema.optional(Schema.Boolean),
  defaultOpen: Schema.optional(Schema.Boolean),
  error: Schema.optional(Schema.Boolean),
  isLoading: Schema.optional(Schema.Boolean),
  markReadOnOpen: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "NotificationMenuSharedProps" });
export type NotificationMenuSharedProps =
  typeof NotificationMenuSharedPropsSchema.Type;

const MessageOverrides = Schema.Record(
  Schema.Literals([
    "archive",
    "archiveAll",
    "archived",
    "emptyArchiveDescription",
    "emptyArchiveTitle",
    "emptyInboxDescription",
    "emptyInboxTitle",
    "errorDescription",
    "errorTitle",
    "inbox",
    "loading",
    "notifications",
  ]),
  Schema.optionalKey(Schema.String),
);
export const NotificationMenuHtmlPropsSchema = Schema.Struct({
  ...NotificationMenuSharedPropsSchema.fields,
  notifications: Schema.Array(NotificationItemSchema),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(MessageOverrides)),
  ),
  canArchive: Schema.optional(Schema.Boolean),
  archivingIds: Schema.optional(Schema.Array(Schema.String)),
}).annotate({ identifier: "NotificationMenuHtmlProps" });
