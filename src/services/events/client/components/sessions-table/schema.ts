import { Schema } from "effect";
import { SessionSummary } from "../../../reporting.schema";
import { commonFields, messageOverrides } from "../table";
import { listFields, listMessages } from "../list-model";

export const SessionsTableProps = Schema.Struct({
  ...commonFields,
  sessions: Schema.Array(SessionSummary),
  locationById: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
  messages: messageOverrides({
    ...listMessages,
    session: Schema.optionalKey(Schema.String),
    location: Schema.optionalKey(Schema.String),
    device: Schema.optionalKey(Schema.String),
    visits: Schema.optionalKey(Schema.String),
    views: Schema.optionalKey(Schema.String),
    lastSeen: Schema.optionalKey(Schema.String),
  }),
}).annotate({ identifier: "SessionsTableProps" });
export type SessionsTableProps = typeof SessionsTableProps.Type;

export const SessionsTableQueryProps = Schema.Struct({
  ...listFields,
  messages: SessionsTableProps.fields.messages,
  locale: SessionsTableProps.fields.locale,
  locationById: SessionsTableProps.fields.locationById,
}).annotate({ identifier: "SessionsTableQueryProps" });
export type SessionsTableQueryProps = typeof SessionsTableQueryProps.Type;
