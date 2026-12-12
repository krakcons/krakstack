import { Schema } from "effect";
import { DataTableItemSchema } from "@/components/data-table/schema";
import { EventRecord } from "../../../reporting.schema";
import { commonFields, messageOverrides } from "../table";
import { listFields, listMessages } from "../list-model";

export const EventsTableProps = Schema.Struct({
  ...commonFields,
  events: Schema.Array(EventRecord),
  names: Schema.optionalKey(
    Schema.Array(
      Schema.Struct({
        value: Schema.NonEmptyString,
        label: Schema.String,
      }),
    ),
  ),
  dataById: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.Array(DataTableItemSchema)),
  ),
  showSession: Schema.optionalKey(Schema.Boolean),
  messages: messageOverrides({
    ...listMessages,
    type: Schema.optionalKey(Schema.String),
    session: Schema.optionalKey(Schema.String),
    data: Schema.optionalKey(Schema.String),
    date: Schema.optionalKey(Schema.String),
  }),
}).annotate({ identifier: "EventsTableProps" });
export type EventsTableProps = typeof EventsTableProps.Type;

export const EventsTableQueryProps = Schema.Struct({
  ...listFields,
  messages: EventsTableProps.fields.messages,
  locale: EventsTableProps.fields.locale,
  names: EventsTableProps.fields.names,
}).annotate({ identifier: "EventsTableQueryProps" });
export type EventsTableQueryProps = typeof EventsTableQueryProps.Type;
