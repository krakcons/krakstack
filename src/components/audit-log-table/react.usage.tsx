import {
  AuditLogTable,
  type AuditLogTableProps,
} from "@krak-stack/registry/audit-log-table/react";

// Fetch only records the current user can see, using the controlled table query.
export const ActivityHistory = ({
  entries,
  rowCount,
  events,
  state,
  onStateChange,
}: AuditLogTableProps) => (
  <AuditLogTable
    entries={entries}
    rowCount={rowCount}
    events={events}
    state={state}
    onStateChange={onStateChange}
  />
);
