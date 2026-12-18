import { Context, Effect, Layer, Schema } from "effect";
import { FetchHttpClient } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { Query, UiHttpApi } from "effect/ui";
import { AuditLogPage, AuditLogQuery, EventsApi } from "../api.group";
import {
  EventsQuery,
  PaginatedEvents,
  SessionIdParams,
  SessionsQuery,
  SessionView,
} from "../reporting.schema";

export const makeEventsClient = (
  options?: Parameters<typeof HttpApiClient.make>[1],
) => HttpApiClient.make(EventsApi, options);

class EventsApiClient extends Context.Service<
  EventsApiClient,
  HttpApiClient.ForApi<typeof EventsApi>
>()("Events/ApiClient") {}

const scopeKey = Schema.Redacted(Schema.NonEmptyString);
const locale = Schema.optionalKey(Schema.String);
const unavailable = () => "unavailable" as const;

// Optional host-formatted cells belong to the UI query result, not the HTTP API.
const dataById = Schema.optionalKey(
  Schema.Record(
    Schema.String,
    Schema.Array(
      Schema.Struct({ value: Schema.NonEmptyString, label: Schema.String }),
    ),
  ),
);
export class AuditLog extends Query.Service<AuditLog>()("Events/AuditLog", {
  args: Schema.Struct({ scopeKey, query: AuditLogQuery }),
  success: AuditLogPage,
  error: Schema.Literal("unavailable"),
  staleTime: 0,
}) {}

/** Hosts can also supply this Query using their own authenticated client. */
export const auditLogBrowserQueryLayer = (baseUrl: string) =>
  AuditLog.toLayer(({ query }) =>
    makeEventsClient({ baseUrl }).pipe(
      Effect.flatMap(({ events }) => events.listAudit({ query })),
      Effect.mapError(unavailable),
    ),
  ).pipe(Layer.provide(FetchHttpClient.layer));

export class EventsList extends Query.Service<EventsList>()("Events/List", {
  args: Schema.Struct({ scopeKey, locale, query: EventsQuery }),
  success: Schema.Struct({ ...PaginatedEvents.fields, dataById }),
  error: Schema.Literal("unavailable"),
  staleTime: "30 seconds",
}) {}

export class SessionsList extends UiHttpApi.QueryService<SessionsList>()(
  "Events/Sessions",
  {
    api: EventsApi,
    client: EventsApiClient,
    group: "events",
    endpoint: "listSessions",
    args: Schema.Struct({ scopeKey, query: SessionsQuery }),
    request: ({ query }) => ({ query }),
    staleTime: "30 seconds",
  },
) {}

export class SessionDetail extends Query.Service<SessionDetail>()(
  "Events/Session",
  {
    args: Schema.Struct({ scopeKey, locale, params: SessionIdParams }),
    success: Schema.Struct({ ...SessionView.fields, dataById }),
    error: Schema.Literals(["not-found", "unavailable"]),
    staleTime: "30 seconds",
  },
) {}

/** scopeKey partitions the UI cache; it is never sent as authorization. */
export const eventsBrowserQueryLayer = (baseUrl: string) => {
  const client = makeEventsClient({ baseUrl });
  return Layer.mergeAll(
    auditLogBrowserQueryLayer(baseUrl),
    EventsList.toLayer(({ query }) =>
      client.pipe(
        Effect.flatMap(({ events }) => events.listEvents({ query })),
        Effect.mapError(unavailable),
      ),
    ),
    SessionsList.layer.pipe(
      Layer.provide(Layer.effect(EventsApiClient, client)),
    ),
    SessionDetail.toLayer(({ params }) =>
      client.pipe(
        Effect.flatMap(({ events }) => events.getSession({ params })),
        Effect.mapError((error) =>
          error._tag === "NotFound" ? ("not-found" as const) : unavailable(),
        ),
      ),
    ),
  ).pipe(Layer.provide(FetchHttpClient.layer));
};
