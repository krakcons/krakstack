import type { EventLogRecord, EventQuery } from "@/services/events/schema";
import { matchesTableFilter } from "@/components/data-table/index";
import {
  auditActor,
  auditLogMessages,
  auditMethods,
  auditRowTime,
  auditTarget,
} from "./index";

const entry: EventLogRecord = {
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
};

export const auditLogPreview = {
  events: [{ value: entry.eventName, label: entry.eventName }],
  timeZone: "UTC",
};

export const auditPreviewPage = (state: EventQuery, locale: string) => {
  const labels = auditLogMessages(locale);
  const time = auditRowTime(entry);
  const actor = auditActor(entry, labels);
  const target = auditTarget(entry, labels);
  const fields = {
    time,
    eventName: entry.eventName,
    actor: `${actor.label} ${actor.description ?? ""}`,
    record: `${target?.label ?? ""} ${target?.description ?? ""}`,
    method: "session",
  };
  const filterValues = new Map(Object.entries(fields));
  const search = state.globalFilter?.trim().toLocaleLowerCase(locale);
  const values = [
    fields.eventName,
    fields.actor,
    fields.record,
    auditMethods(labels).session,
    new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(time),
  ];
  const matches =
    (!search ||
      values.some((value) =>
        String(value).toLocaleLowerCase(locale).includes(search),
      )) &&
    (state.filters ?? []).every((filter) => {
      const value = filterValues.get(filter.id);
      return matchesTableFilter(
        filter,
        value,
        filter.id === "time" ? "dateTime" : undefined,
        () => String(value ?? ""),
        () => [String(value ?? "")],
      );
    });
  return {
    entries: matches && state.page === 0 ? [entry] : [],
    rowCount: Number(matches),
  };
};
