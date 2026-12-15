import type { ReactNode } from "react";
import {
  DataTable,
  DataTableReferenceCell,
  type DataTableColDef,
  type DataTableStatus,
} from "@/components/ui/data-table";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import type { EventLogRecord, EventQuery } from "@/services/events/schema";
import { eventTextAttribute } from "@/services/events/record";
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
import type { AuditLogTableProps as CommonProps } from "../schema";
export type { AuditLogMessages } from "../schema";
export type AuditLogTableProps = Omit<CommonProps, keyof DataTableStatus> &
  DataTableStatus & {
    onStateChange?: (state: EventQuery) => void;
    renderAction?: (entry: EventLogRecord) => ReactNode;
  };

export const AuditLogTable = ({
  entries,
  events = [],
  rowCount,
  timeZone = "America/New_York",
  locale: localeOverride,
  messages,
  renderAction,
  state,
  onStateChange,
  ...status
}: AuditLogTableProps) => {
  const locale = useKrakstackLocale(localeOverride);
  const labels = auditLogMessages(locale, messages);
  const methods = auditMethods(labels);
  const getActor = (entry: EventLogRecord) => auditActor(entry, labels);
  const columns: DataTableColDef<EventLogRecord>[] = [
    {
      colId: "time",
      headerName: labels.time,
      type: "dateTime",
      typeOptions: { timeZone },
      valueGetter: ({ data }) => new Date(auditRowTime(data)),
    },
    {
      field: "eventName",
      headerName: labels.action,
      filterOptions: events,
      cellRenderer: ({ data }) =>
        renderAction?.(data) ?? auditActionLabel(data, events),
    },
    {
      colId: "record",
      headerName: labels.target,
      filterValueGetter: ({ data }) =>
        [
          eventTextAttribute(data, "app.audit.target.name") ?? "",
          eventTextAttribute(data, "app.audit.target.type") ?? "",
          eventTextAttribute(data, "app.audit.target.id") ?? "",
        ].join(" "),
      type: "reference",
      typeOptions: {
        imageVariant: "square",
        getItem: (entry) => auditTarget(entry, labels),
      },
    },
    {
      colId: "actor",
      headerName: labels.actor,
      filterValueGetter: ({ data }) =>
        [
          eventTextAttribute(data, "user.full_name") ||
            eventTextAttribute(data, "user.name") ||
            eventTextAttribute(data, "user.email") ||
            eventTextAttribute(data, "app.actor.type") ||
            "",
          eventTextAttribute(data, "user.email") ?? "",
          eventTextAttribute(data, "app.actor.id") ??
            eventTextAttribute(data, "user.id") ??
            "",
        ].join(" "),
      sortable: false,
      type: "reference",
      typeOptions: {
        getItem: getActor,
      },
      cellRenderer: ({ data }) => {
        const impersonation = auditImpersonation(data, labels);
        return (
          <div className="flex min-w-0 flex-col gap-1">
            <DataTableReferenceCell item={getActor(data)} />
            {impersonation !== undefined ? (
              <span className="text-muted-foreground text-xs">
                {impersonation}
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      colId: "method",
      headerName: labels.method,
      filterOptions: Object.entries(methods).map(([value, label]) => ({
        value,
        label,
      })),
      filterValueGetter: ({ data }) => auditMethod(data),
      sortable: false,
      valueGetter: ({ data }) => methods[auditMethod(data)],
    },
  ];
  return (
    <section aria-label={labels.title} className={auditTableLayout}>
      <DataTable
        locale={locale}
        status={status}
        state={auditTableState(state)}
        onStateChange={
          onStateChange
            ? (next) =>
                onStateChange({
                  ...next,
                  eventName: undefined,
                })
            : undefined
        }
        features={{
          filtering: !!onStateChange,
          pagination: { mode: "server", rowCount },
          virtualization: { scroll: "internal" },
        }}
        columnDefs={columns}
        rowData={entries}
        getRowId={auditRowId}
      />
    </section>
  );
};
