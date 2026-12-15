import { DataTable, type DataTableColumn } from "@/components/data-table/html";
import { DataTableQuerySchema } from "@/components/data-table/schema";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { tableFeatures } from "../../table";
import {
  sessionLabels,
  sessionReference,
  sessionRows,
  sessionsTableOptions,
  sessionsTableBehaviours,
} from "../index";
import { listResultProps } from "../../list-model";
import { SessionsTableProps } from "../schema";

const Events = UiSchema.TaggedEnum({
  StateChanged: { state: DataTableQuerySchema },
  OpenSession: { sessionId: Schema.String },
});

export const SessionsTableView = Html.component({
  name: "SessionsTable",
  props: SessionsTableProps,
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
    const text = sessionLabels(
      props.locale ?? h.reads.localeConfig?.locale,
      props.messages,
    );
    const columnDefs: DataTableColumn[] = [
      {
        id: "id",
        type: "reference",
        headerName: text.session,
        typeOptions: { imageVariant: "square" },
      },
      { id: "location", type: "text", headerName: text.location },
      { id: "device", type: "list", headerName: text.device },
      { id: "visits", type: "number", headerName: text.visits },
      { id: "views", type: "number", headerName: text.views },
      {
        id: "lastAt",
        type: "dateTime",
        headerName: text.lastSeen,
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
        features: tableFeatures("sessions", props.rowCount),
        rowActivation: true,
        rowData: sessionRows(props).map(({ id, ...cells }) => ({
          id,
          label: id,
          cells: { ...cells, id: sessionReference(id) },
        })),
      },
      onEmit: (event) => {
        if (event._tag === "StateChanged") return Events.StateChanged(event);
        if (event._tag === "RowActivated")
          return Events.OpenSession({ sessionId: event.rowId });
      },
    });
  },
});

export const SessionsTable = Html.component({
  ...sessionsTableOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...sessionsTableBehaviours,
  view: (h, state) => {
    const copy = sessionLabels(
      h.props.locale ?? h.reads.localeConfig?.locale,
      h.props.messages,
    );
    const { rows, ...result } = listResultProps(h.queries.page, state, copy);
    return SessionsTableView(h, {
      props: {
        ...h.props,
        ...result,
        label: copy.title,
        state,
        sessions: rows,
      },
      onEmit: (event) => event,
    });
  },
});
