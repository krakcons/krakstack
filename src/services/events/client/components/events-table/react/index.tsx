import {
  DataTable,
  type DataTableColDef,
  type DataTablePublicState,
} from "@/components/data-table/react";
import { useKrakstackLocale } from "@/components/krakstack-provider/react";
import { tableFeatures } from "../../table";
import { eventLabels, eventRows } from "../index";
import type { EventsTableProps } from "../schema";

export const EventsTableView = (
  props: EventsTableProps & {
    onStateChange?: (state: DataTablePublicState) => void;
    onOpenSession?: (sessionId: string) => void;
  },
) => {
  const text = eventLabels(useKrakstackLocale(props.locale), props.messages);
  const rows = eventRows(props);
  const showSession = props.showSession !== false;
  type Row = (typeof rows)[number];
  const columnDefs: DataTableColDef<Row>[] = [
    {
      field: "name",
      type: "text",
      display: "badge",
      headerName: text.type,
      filterable: !!props.names?.length,
      typeOptions: { options: props.names ?? [] },
      filterOptions: props.names ?? [],
    },
    ...(showSession
      ? [
          {
            field: "sessionId" as const,
            type: "text" as const,
            headerName: text.session,
            filterable: false,
          },
        ]
      : []),
    {
      field: "data",
      type: "list",
      headerName: text.data,
      filterable: false,
      typeOptions: { getItems: (row) => row.data, emptyLabel: "—" },
    },
    {
      field: "createdAt",
      type: "dateTime",
      headerName: text.date,
      typeOptions: { timeZone: "UTC" },
    },
  ];
  return (
    <section aria-label={props.label} className="flex min-h-0 flex-col">
      <DataTable
        locale={props.locale}
        state={props.state}
        status={props.status}
        rowData={rows}
        columnDefs={columnDefs}
        getRowId={(row) => row.id}
        features={tableFeatures(
          showSession ? "events" : "session-activity",
          props.rowCount,
        )}
        onStateChange={props.onStateChange}
        onRowClicked={
          showSession &&
          props.onOpenSession &&
          rows.some((row) => row.sessionId !== null)
            ? (row) => {
                if (row.sessionId !== null)
                  props.onOpenSession?.(row.sessionId);
              }
            : undefined
        }
      />
    </section>
  );
};

const model = React.component(eventsTableOptions)
  .make(eventsTableBehaviours)
  .pipe(Component.provide(eventsBrowserQueryLayer("")));

export const EventsTable = ({
  onStateChange,
  onOpenSession,
  ...props
}: EventsTableQueryProps & {
  onStateChange?: (state: ListState) => void;
  onOpenSession?: (sessionId: string) => void;
}) => {
  const copy = eventLabels(useKrakstackLocale(props.locale), props.messages);
  const h = React.useView(model, props, {
    onEmit: (event) => {
      if (event._tag === "StateChanged") onStateChange?.(event.state);
      else onOpenSession?.(event.sessionId);
    },
  });
  const { rows, ...result } = listResultProps(
    h.queries?.page ?? AsyncResult.initial(),
    h.model,
    copy,
  );
  return (
    <EventsTableView
      {...props}
      {...result}
      label={copy.title}
      state={h.model}
      events={rows}
      onStateChange={(state) => h.send(ListMessage.StateChanged({ state }))}
      onOpenSession={
        onOpenSession &&
        ((sessionId) => h.send(ListMessage.OpenSession({ sessionId })))
      }
    />
  );
};
import { Component } from "effect/ui";
import { AsyncResult } from "effect/reactivity";
import { React } from "@/lib/effect-ui-adapter/react";
import { eventsBrowserQueryLayer } from "../../../index";
import { ListMessage, listResultProps, type ListState } from "../../list-model";
import { eventsTableOptions, eventsTableBehaviours } from "../index";
import type { EventsTableQueryProps } from "../schema";
