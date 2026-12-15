import { DataTable, type DataTableColumn } from "@/components/data-table/html";
import { DataTableQuerySchema } from "@/components/data-table/schema";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { tableFeatures } from "../../table";
import {
  eventLabels,
  eventRows,
  eventsTableOptions,
  eventsTableBehaviours,
} from "../index";
import { listResultProps } from "../../list-model";
import { EventsTableProps } from "../schema";

const Events = UiSchema.TaggedEnum({
  StateChanged: { state: DataTableQuerySchema },
  OpenSession: { sessionId: Schema.String },
});

export const EventsTableView = Html.component({
  name: "EventsTable",
  props: EventsTableProps,
  events: Events,
  message: Events,
  model: Schema.Null,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  init: () => null,
  update: {
    StateChanged: ($, event) => $.emit(event),
    OpenSession: ($, event) => $.emit(event),
  },
  view: (h) => {
    const { props } = h;
    const text = eventLabels(
      props.locale ?? h.reads.localeConfig?.locale,
      props.messages,
    );
    const showSession = props.showSession !== false;
    const rows = eventRows(props);
    const columnDefs: DataTableColumn[] = [
      {
        id: "name",
        type: "text",
        display: "badge",
        headerName: text.type,
        filterable: !!props.names?.length,
        typeOptions: { options: props.names ?? [] },
      },
      ...(showSession
        ? [
            {
              id: "sessionId",
              type: "text" as const,
              headerName: text.session,
              filterable: false,
            },
          ]
        : []),
      { id: "data", type: "list", headerName: text.data, filterable: false },
      {
        id: "createdAt",
        type: "dateTime",
        headerName: text.date,
        typeOptions: { timeZone: "UTC" },
      },
    ];
    return DataTable(h, {
      props: {
        label: props.label,
        columnDefs,
        ...(props.locale === undefined ? {} : { locale: props.locale }),
        ...(props.state === undefined ? {} : { state: props.state }),
        ...(props.status === undefined ? {} : { status: props.status }),
        features: tableFeatures(
          showSession ? "events" : "session-activity",
          props.rowCount,
        ),
        rowActivation:
          showSession && rows.some((row) => row.sessionId !== null),
        rowData: rows.map(({ id, name, sessionId, data, createdAt }) => ({
          id,
          label: name,
          cells: { name, sessionId, data, createdAt },
        })),
      },
      onEmit: (event) => {
        if (event._tag === "StateChanged") return Events.StateChanged(event);
        if (event._tag === "RowActivated") {
          const sessionId = rows.find(
            (row) => row.id === event.rowId,
          )?.sessionId;
          if (sessionId != null) return Events.OpenSession({ sessionId });
        }
      },
    });
  },
});

export const EventsTable = Html.component({
  ...eventsTableOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...eventsTableBehaviours,
  view: (h, state) => {
    const copy = eventLabels(
      h.props.locale ?? h.reads.localeConfig?.locale,
      h.props.messages,
    );
    const { rows, ...result } = listResultProps(h.queries.page, state, copy);
    return EventsTableView(h, {
      props: { ...h.props, ...result, label: copy.title, state, events: rows },
      onEmit: (event) => event,
    });
  },
});
