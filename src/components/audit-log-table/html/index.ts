import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { DataTable, type DataTableColumn } from "@/components/data-table/html";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { EventQuery } from "@/services/events/schema";
import { auditTableLayout } from "../classes";
import {
  auditActionLabel,
  auditActor,
  auditImpersonation,
  auditLogMessages,
  auditMethod,
  auditMethods,
  auditRowId,
  auditRowTime,
  auditTableState,
  auditTarget,
} from "../index";
import { AuditLogTablePropsSchema, type AuditLogTableProps } from "../schema";

export type { AuditLogMessages, AuditLogTableProps } from "../schema";
export { EventQuery as AuditLogQuerySchema } from "@/services/events/schema";
export type { EventQuery as AuditLogQuery } from "@/services/events/schema";

const StateChanged = UiSchema.TaggedEnum({
  StateChanged: { state: EventQuery },
});

const options = {
  name: "AuditLogTable",
  props: AuditLogTablePropsSchema,
  model: Schema.Null,
  message: StateChanged,
  events: StateChanged,
  restore: false,
} as const;

type StateChanged = typeof StateChanged.Type;
const update: (
  context: Component.Update<
    null,
    StateChanged,
    StateChanged,
    AuditLogTableProps
  >,
  message: StateChanged,
) => Component.Step<null, StateChanged, StateChanged> = Component.define(
  options,
).update({
  StateChanged: ($, { state: { eventName: _legacy, ...state } }) =>
    $.emit(StateChanged.StateChanged({ state })),
});

/** The host owns the query and supplies the matching server page. */
export const AuditLogTable = Html.component({
  ...options,
  reads: { locale: krakstackLocaleRead },
}).make({
  init: () => null,
  update,
  view: (h) => {
    const {
      entries,
      events = [],
      rowCount,
      timeZone = "America/New_York",
      state,
      loading,
      empty,
      error,
    } = h.props;
    const locale = h.props.locale ?? h.reads.locale?.locale ?? "en";
    const labels = auditLogMessages(locale, h.props.messages);
    const methods = auditMethods(labels);
    const tableState = auditTableState(state);
    const actionOptions = new Map(
      events.map(({ value, label }) => [value, label]),
    );
    const actionFilter = tableState?.filters?.find(
      ({ id }) => id === "eventName",
    );
    if (actionFilter?.kind === "values") {
      for (const value of actionFilter.values) {
        if (!actionOptions.has(value)) actionOptions.set(value, value);
      }
    }
    const columns: DataTableColumn[] = [
      {
        id: "time",
        headerName: labels.time,
        type: "dateTime",
        typeOptions: { timeZone },
      },
      {
        id: "eventName",
        headerName: labels.action,
        type: "list",
        filterOptions: Array.from(actionOptions, ([value, label]) => ({
          value,
          label,
        })),
        filterable: actionOptions.size > 0,
      },
      { id: "record", headerName: labels.target, type: "reference" },
      {
        id: "actor",
        headerName: labels.actor,
        type: "reference",
        sortable: false,
      },
      {
        id: "method",
        headerName: labels.method,
        type: "list",
        sortable: false,
        filterOptions: Object.entries(methods).map(([value, label]) => ({
          value,
          label,
        })),
      },
    ];
    return h.section
      .class(auditTableLayout)
      .attr("aria-label", labels.title)
      .children(
        DataTable(h, {
          props: {
            label: labels.title,
            locale,
            columnDefs: columns,
            state: tableState,
            status: { loading, error, empty },
            features: {
              filtering: state !== undefined,
              pagination: { mode: "server", rowCount },
              virtualization: { scroll: "internal" },
            },
            rowData: entries.map((entry) => {
              const actor = auditActor(entry, labels);
              const impersonation = auditImpersonation(entry, labels);
              const description = [actor.description, impersonation]
                .filter(Boolean)
                .join(" · ");
              const method = auditMethod(entry);
              const action = auditActionLabel(entry, events);
              return {
                id: auditRowId(entry),
                label: action,
                cells: {
                  time: auditRowTime(entry),
                  eventName: [
                    {
                      value: entry.eventName,
                      label: action,
                    },
                  ],
                  record: auditTarget(entry, labels),
                  actor: description
                    ? { label: actor.label, description }
                    : { label: actor.label },
                  method: [{ value: method, label: methods[method] }],
                },
              };
            }),
          },
          onEmit: (event) =>
            event._tag === "StateChanged"
              ? StateChanged.StateChanged({ state: event.state })
              : undefined,
        }),
      );
  },
});
