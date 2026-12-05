import { eventTextAttribute } from "@/services/events/record";
import type { EventLogRecord, EventQuery } from "@/services/events/schema";
import type { AuditLogMessages, AuditLogTableProps } from "./schema";

const defaultMessages = {
  en: {
    title: "Activity history",
    event: "Action",
    allEvents: "All actions",
    time: "Time",
    action: "Action",
    target: "Target",
    actor: "Actor",
    method: "Method",
    actorMember: "Member",
    impersonatedBy: "Impersonated by",
    actorOrganization: "Organization",
    methodApiKey: "API Key",
    methodSession: "User session",
    methodUnknown: "Unknown",
  },
  fr: {
    title: "Historique d’activité",
    event: "Action",
    allEvents: "Toutes les actions",
    time: "Date",
    action: "Action",
    target: "Cible",
    actor: "Acteur",
    method: "Méthode",
    actorMember: "Membre",
    impersonatedBy: "Identité empruntée par",
    actorOrganization: "Organisation",
    methodApiKey: "Clé API",
    methodSession: "Session utilisateur",
    methodUnknown: "Inconnue",
  },
} satisfies Record<string, AuditLogMessages>;

export const auditLogMessages = (
  locale: string,
  messages?: AuditLogTableProps["messages"],
) => {
  const base = locale.split("-")[0];
  return {
    ...(base === "fr" ? defaultMessages.fr : defaultMessages.en),
    ...messages?.[base],
    ...messages?.[locale],
  };
};

export const auditTableState = (state?: EventQuery): EventQuery | undefined =>
  state?.eventName && !state.filters?.some(({ id }) => id === "eventName")
    ? {
        ...state,
        filters: [
          ...(state.filters ?? []),
          { id: "eventName", kind: "values", values: [state.eventName] },
        ],
      }
    : state;

export const auditRowId = (entry: EventLogRecord) =>
  eventTextAttribute(entry, "log.record.uid") ??
  `${entry.timeUnixNano}:${entry.eventName}`;

export const auditRowTime = (entry: EventLogRecord) =>
  Number(BigInt(entry.timeUnixNano) / 1_000_000n);

export const auditActionLabel = (
  entry: EventLogRecord,
  events: NonNullable<AuditLogTableProps["events"]>,
) =>
  events.find(({ value }) => value === entry.eventName)?.label ??
  entry.eventName;

export const auditActor = (entry: EventLogRecord, labels: AuditLogMessages) => {
  const type = eventTextAttribute(entry, "app.actor.type");
  const userId = eventTextAttribute(entry, "user.id");
  const id = eventTextAttribute(entry, "app.actor.id") ?? userId;
  if (type === "organization")
    return { label: labels.actorOrganization, description: id ?? undefined };
  if (type === "user" || userId !== null) {
    const name =
      eventTextAttribute(entry, "user.full_name") ||
      eventTextAttribute(entry, "user.name");
    const email = eventTextAttribute(entry, "user.email");
    return {
      label: name || email || labels.actorMember,
      description: (name ? email || id : id) ?? undefined,
    };
  }
  return { label: type ?? labels.actor, description: id ?? undefined };
};

export const auditTarget = (
  entry: EventLogRecord,
  labels: AuditLogMessages,
) => {
  const id = eventTextAttribute(entry, "app.audit.target.id");
  const name = eventTextAttribute(entry, "app.audit.target.name");
  const type = eventTextAttribute(entry, "app.audit.target.type");
  return id === null
    ? null
    : {
        label: name && name !== id ? name : type || labels.target,
        description: name && name !== id && type ? `${type} · ${id}` : id,
      };
};

export const auditImpersonation = (
  entry: EventLogRecord,
  labels: AuditLogMessages,
) => {
  const id = eventTextAttribute(entry, "app.auth.impersonator.id");
  return id === null ? undefined : `${labels.impersonatedBy}: ${id}`;
};

export const auditMethod = (entry: EventLogRecord) => {
  const method = eventTextAttribute(entry, "app.auth.method");
  return method === "session" || method === "api_key" ? method : "unknown";
};

export const auditMethods = (labels: AuditLogMessages) => ({
  session: labels.methodSession,
  api_key: labels.methodApiKey,
  unknown: labels.methodUnknown,
});
