import { AuditLogTable } from "./react";
import { getLocale } from "@/paraglide/runtime";
import type { EventLogRecord } from "@/services/events/schema";

const entries: readonly EventLogRecord[] = [
  {
    eventName: "project.updated",
    timeUnixNano: "1793559600000000000",
    attributes: Object.entries({
      "app.actor.type": "user",
      "user.id": "user-1",
      "user.full_name": "Camille Martin",
      "app.audit.target.id": "project-1",
      "app.audit.target.name": "Atlas",
      "app.auth.method": "session",
    }).map(([key, stringValue]) => ({ key, value: { stringValue } })),
  },
];

export const Preview = () => (
  <AuditLogTable
    entries={entries}
    rowCount={entries.length}
    events={[{ value: "project.updated", label: "project.updated" }]}
    timeZone="UTC"
    locale={getLocale()}
  />
);
