import { Schema } from "effect";
import { EventLogRecord, EventQuery } from "@/services/events/schema";

const AuditLogMessagesSchema = Schema.Struct({
  title: Schema.String,
  event: Schema.String,
  allEvents: Schema.String,
  time: Schema.String,
  action: Schema.String,
  target: Schema.String,
  actor: Schema.String,
  method: Schema.String,
  actorMember: Schema.String,
  impersonatedBy: Schema.String,
  actorOrganization: Schema.String,
  methodApiKey: Schema.String,
  methodSession: Schema.String,
  methodUnknown: Schema.String,
}).annotate({ identifier: "AuditLogMessages" });

export type AuditLogMessages = typeof AuditLogMessagesSchema.Type;

export const AuditLogTablePropsSchema = Schema.Struct({
  entries: Schema.Array(EventLogRecord),
  rowCount: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  events: Schema.optionalKey(
    Schema.Array(Schema.Struct({ value: Schema.String, label: Schema.String })),
  ),
  state: Schema.optionalKey(EventQuery),
  timeZone: Schema.optionalKey(Schema.String),
  locale: Schema.optionalKey(Schema.String),
  messages: Schema.optionalKey(
    Schema.Record(
      Schema.String,
      AuditLogMessagesSchema.mapFields((fields) => ({
        title: Schema.optional(fields.title),
        event: Schema.optional(fields.event),
        allEvents: Schema.optional(fields.allEvents),
        time: Schema.optional(fields.time),
        action: Schema.optional(fields.action),
        target: Schema.optional(fields.target),
        actor: Schema.optional(fields.actor),
        method: Schema.optional(fields.method),
        actorMember: Schema.optional(fields.actorMember),
        impersonatedBy: Schema.optional(fields.impersonatedBy),
        actorOrganization: Schema.optional(fields.actorOrganization),
        methodApiKey: Schema.optional(fields.methodApiKey),
        methodSession: Schema.optional(fields.methodSession),
        methodUnknown: Schema.optional(fields.methodUnknown),
      })),
    ),
  ),
  loading: Schema.optionalKey(Schema.Boolean),
  error: Schema.optionalKey(Schema.String),
  empty: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "AuditLogTableProps" });

export type AuditLogTableProps = typeof AuditLogTablePropsSchema.Type;
