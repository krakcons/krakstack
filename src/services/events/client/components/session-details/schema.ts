import { Schema } from "effect";
import { SessionView } from "../../../reporting.schema";
import { EventsTableProps } from "../events-table/schema";
import { SessionDetail } from "../../index";
import { messageOverrides } from "../table";

const messages = messageOverrides({
  overview: Schema.optionalKey(Schema.String),
  activity: Schema.optionalKey(Schema.String),
  firstSeen: Schema.optionalKey(Schema.String),
  lastSeen: Schema.optionalKey(Schema.String),
  location: Schema.optionalKey(Schema.String),
  environment: Schema.optionalKey(Schema.String),
  visits: Schema.optionalKey(Schema.String),
  views: Schema.optionalKey(Schema.String),
  events: Schema.optionalKey(Schema.String),
  duration: Schema.optionalKey(Schema.String),
  pageView: Schema.optionalKey(Schema.String),
  path: Schema.optionalKey(Schema.String),
  referrer: Schema.optionalKey(Schema.String),
  empty: Schema.optionalKey(Schema.String),
  loading: Schema.optionalKey(Schema.String),
  notFound: Schema.optionalKey(Schema.String),
  error: Schema.optionalKey(Schema.String),
});

export const SessionDetailsProps = Schema.Struct({
  ...SessionView.fields,
  locale: Schema.optionalKey(Schema.String),
  names: EventsTableProps.fields.names,
  dataById: EventsTableProps.fields.dataById,
  messages,
}).annotate({ identifier: "SessionDetailsProps" });

export type SessionDetailsProps = typeof SessionDetailsProps.Type;

export const SessionDetailsQueryProps = Schema.Struct({
  scopeKey: SessionDetail.args.fields.scopeKey,
  sessionId: SessionDetail.args.fields.params.fields.sessionId,
  locale: SessionDetailsProps.fields.locale,
  names: SessionDetailsProps.fields.names,
  messages,
}).annotate({ identifier: "SessionDetailsQueryProps" });
export type SessionDetailsQueryProps = typeof SessionDetailsQueryProps.Type;
