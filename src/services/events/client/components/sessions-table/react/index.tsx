import {
  DataTable,
  type DataTableColDef,
  type DataTablePublicState,
} from "@/components/data-table/react";
import { useKrakstackLocale } from "@/components/krakstack-provider/react";
import { tableFeatures } from "../../table";
import { sessionLabels, sessionReference, sessionRows } from "../index";
import type { SessionsTableProps } from "../schema";

export const SessionsTableView = (
  props: SessionsTableProps & {
    onStateChange?: (state: DataTablePublicState) => void;
    onOpenSession?: (sessionId: string) => void;
  },
) => {
  const text = sessionLabels(useKrakstackLocale(props.locale), props.messages);
  const rows = sessionRows(props);
  const columnDefs: DataTableColDef<(typeof rows)[number]>[] = [
    {
      field: "id",
      type: "reference",
      headerName: text.session,
      typeOptions: {
        imageVariant: "square",
        getItem: ({ id }) => sessionReference(id),
      },
    },
    { field: "location", type: "text", headerName: text.location },
    {
      field: "device",
      type: "list",
      headerName: text.device,
      typeOptions: { getItems: (row) => row.device, emptyLabel: "—" },
    },
    { field: "visits", type: "number", headerName: text.visits },
    { field: "views", type: "number", headerName: text.views },
    {
      field: "lastAt",
      type: "dateTime",
      headerName: text.lastSeen,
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
        features={tableFeatures("sessions", props.rowCount)}
        onStateChange={props.onStateChange}
        onRowClicked={
          props.onOpenSession && ((row) => props.onOpenSession?.(row.id))
        }
      />
    </section>
  );
};

const model = React.component(sessionsTableOptions)
  .make(sessionsTableBehaviours)
  .pipe(Component.provide(eventsBrowserQueryLayer("")));

export const SessionsTable = ({
  onStateChange,
  onOpenSession,
  ...props
}: SessionsTableQueryProps & {
  onStateChange?: (state: ListState) => void;
  onOpenSession?: (sessionId: string) => void;
}) => {
  const copy = sessionLabels(useKrakstackLocale(props.locale), props.messages);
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
    <SessionsTableView
      {...props}
      {...result}
      label={copy.title}
      state={h.model}
      sessions={rows}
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
import { sessionsTableOptions, sessionsTableBehaviours } from "../index";
import type { SessionsTableQueryProps } from "../schema";
