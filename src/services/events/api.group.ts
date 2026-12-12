import {
  HttpApi,
  HttpApiEndpoint,
  HttpApiError,
  HttpApiGroup,
  OpenApi,
} from "effect/http-api";
import { PaginatedResponse } from "@/lib/query";
import { Schema } from "effect";
import { AuditSortId, EventLogRecord, EventQuery } from "./schema";
import {
  EventsQuery,
  PaginatedEvents,
  PaginatedSessions,
  SessionIdParams,
  SessionsQuery,
  SessionView,
} from "./reporting.schema";

const errors = [HttpApiError.Forbidden, HttpApiError.InternalServerError];

export const AuditLogPage = PaginatedResponse(EventLogRecord).annotate({
  identifier: "AuditLogPage",
});

export const AuditLogQuery = EventQuery.check(
  Schema.makeFilter(
    ({ sort }) =>
      sort?.every(({ id }) => Schema.is(AuditSortId)(id)) !== false ||
      "Unsupported audit sort field",
  ),
).annotate({ identifier: "AuditLogQuery" });

/** Audit-only hosts can mount this variant without an analytics service. */
export const EventsAuditApiGroup = HttpApiGroup.make("events").add(
  HttpApiEndpoint.get("listAudit", "/events/audit", {
    query: AuditLogQuery,
    success: AuditLogPage,
    error: errors,
  }).annotate(OpenApi.Summary, "List audit events for the active organization"),
);

/** Hosts must attach their verified actor middleware before registering this group. */
export const EventsApiGroup = EventsAuditApiGroup.add(
  HttpApiEndpoint.get("listEvents", "/events", {
    query: EventsQuery,
    success: PaginatedEvents,
    error: errors,
  }).annotate(OpenApi.Summary, "List analytics events"),
  HttpApiEndpoint.get("listSessions", "/events/sessions", {
    query: SessionsQuery,
    success: PaginatedSessions,
    error: errors,
  }).annotate(OpenApi.Summary, "List analytics sessions"),
  HttpApiEndpoint.get("getSession", "/events/sessions/:sessionId", {
    params: SessionIdParams,
    success: SessionView,
    error: [...errors, HttpApiError.NotFound],
  }).annotate(OpenApi.Summary, "Get an analytics session and its activity"),
);

/** Browser contract. Servers bind EventsApiGroup against their own root API. */
export const EventsApi = HttpApi.make("EventsApi")
  .add(EventsApiGroup)
  .prefix("/api");
