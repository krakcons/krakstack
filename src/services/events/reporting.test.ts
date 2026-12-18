import { expect, it } from "@effect/vitest";
import { PgClient } from "@effect/sql-pg";
import { BrowserCrypto } from "@effect/platform-browser";
import { Config, Context, Effect, Layer, Redacted } from "effect";
import { FetchHttpClient, HttpRouter, HttpServer } from "effect/http";
import { HttpApi, HttpApiBuilder } from "effect/http-api";
import { SqlClient } from "effect/sql";
import { Query } from "effect/ui";
import { OtlpResource } from "effect/observability";
import { CurrentActor } from "@/lib/access";
import { Otlp } from "../opentelemetry";
import { OtlpEvents } from "../opentelemetry/events";
import { EventsApiGroup, EventsAuditApiGroup } from "./api.group";
import { eventsApiHandlers, makeListAuditHandler } from "./api.builder";
import {
  AuditLog,
  EventsList,
  SessionDetail,
  SessionsList,
  eventsBrowserQueryLayer,
  auditLogBrowserQueryLayer,
} from "./client";
import { Events } from "./index";
import { migrateEvents } from "./migrations";
import { EventsReporting } from "./reporting";

const Api = HttpApi.make("EventsTestHost").add(EventsApiGroup).prefix("/api");
const permission = "test:analytics:read";
const auditPermission = "courses:audit:read";
const bound = HttpApiBuilder.group(Api, "events", (handlers) =>
  handlers.handleAll(
    eventsApiHandlers({
      analyticsRead: permission,
      auditRead: auditPermission,
    }),
  ),
);
const AuditOnlyApi = HttpApi.make("AuditOnlyHost")
  .add(EventsAuditApiGroup)
  .prefix("/api");
const auditOnlyBound = HttpApiBuilder.group(
  AuditOnlyApi,
  "events",
  (handlers) =>
    handlers.handle("listAudit", makeListAuditHandler(auditPermission)),
);
const database = PgClient.layerConfig({
  url: Config.Redacted("TEST_DATABASE_URL"),
});

it.effect("keeps the sessions cache scoped without sending the scope key", () =>
  Effect.gen(function* () {
    const requests: Array<Request> = [];
    const page = {
      data: [],
      meta: { page: 2, pageSize: 20, total: 0, pageCount: 0 },
    };
    const args = {
      scopeKey: Redacted.make("first-session"),
      query: { page: 2, pageSize: 20 },
    };

    const load = Effect.gen(function* () {
      expect(yield* SessionsList.get(args)).toEqual(page);
      expect(yield* SessionsList.get(args)).toEqual(page);
      expect(
        yield* Effect.flip(
          SessionsList.get({
            ...args,
            scopeKey: Redacted.make("second-session"),
          }),
        ),
      ).toMatchObject({ _tag: "Forbidden" });
    });
    yield* load.pipe(
      Effect.provide(
        Layer.merge(
          Query.layer(),
          eventsBrowserQueryLayer("http://test.local"),
        ),
      ),
      Effect.provideService(
        FetchHttpClient.Fetch,
        Object.assign(
          async (input: RequestInfo | URL, init?: RequestInit) => {
            requests.push(new Request(input, init));
            return requests.length === 1
              ? Response.json(page)
              : Response.json({ _tag: "Forbidden" }, { status: 403 });
          },
          { preconnect: () => {} },
        ),
      ),
    );

    expect(requests.map(({ url }) => new URL(url).pathname)).toEqual([
      "/api/events/sessions",
      "/api/events/sessions",
    ]);
    for (const { url } of requests) {
      expect(Object.fromEntries(new URL(url).searchParams)).toEqual({
        page: "2",
        pageSize: "20",
      });
    }
  }),
);

it.effect.skipIf(!process.env.TEST_DATABASE_URL)(
  "serves scoped event lists, session summaries and activity through the host API",
  () =>
    Effect.gen(function* () {
      yield* migrateEvents;
      const sql = yield* SqlClient.SqlClient;
      const serviceName = `events-test-${crypto.randomUUID()}`;
      const date = Date.UTC(2026, 11, 12);
      yield* Effect.addFinalizer(() =>
        sql`DELETE FROM events WHERE service_name = ${serviceName}`.pipe(
          Effect.orDie,
        ),
      );
      for (const [id, org, session, type, category, occurred] of [
        ["1", "allowed", "shared", "page", "analytics", date],
        ["2", "allowed", "shared", "custom", "analytics", date + 1000],
        ["3", "allowed", "shared", "custom", "audit", date + 2000],
        ["4", "other", "shared", "page", "analytics", date + 3000],
        ["5", "other", "other-only", "page", "analytics", date + 4000],
        ["6", "other", null, "custom", "audit", date + 5000],
        ["7", "allowed", null, "custom", "audit", date + 6000],
      ] as const) {
        const attributes = [
          { key: "app.event.category", value: { stringValue: category } },
          { key: "app.count", value: { intValue: "2" } },
          {
            key: "app.flags",
            value: { arrayValue: { values: [{ boolValue: false }] } },
          },
          { key: "app.actor.id", value: { stringValue: "private" } },
          {
            key: "app.audit.target.name",
            value: { stringValue: `Record ${id}` },
          },
          { key: "geo.locality.name", value: { stringValue: "Montréal" } },
        ];
        const eventName =
          category === "audit"
            ? id === "7"
              ? "record.created"
              : "record.updated"
            : type === "page"
              ? "pageview"
              : "search";
        const payload = JSON.stringify({
          resourceLogs: [
            {
              scopeLogs: [
                {
                  logRecords: [
                    {
                      eventName,
                      timeUnixNano: `${occurred}000000`,
                      attributes,
                    },
                  ],
                },
              ],
            },
          ],
        });
        yield* sql`INSERT INTO events (
        service_name, source, event_id, event_name, event_type, occurred_at,
        received_at, organization_id, session_id, payload_json
      ) VALUES (
        ${serviceName}, 'server', ${id}, ${eventName}, ${type}, ${occurred},
        ${occurred}, ${org}, ${session}, ${payload}::jsonb
      )`;
      }
      const actorContext = (
        permissions: ReadonlySet<string>,
        organizationId: string | null = "allowed",
      ) =>
        Context.make(CurrentActor, {
          actor: {
            type: "user",
            userId: "user",
            organizationId,
            roles: [],
          },
          organizationId,
          permissions,
        });
      const eventStorage = Events.baseLayerWith({
        serviceName,
        origin: "http://test.local",
        secret: Redacted.make("test-secret-at-least-thirty-two-characters"),
      }).pipe(
        Layer.provide(
          Layer.mergeAll(
            Layer.succeed(Otlp, { resource: OtlpResource.fromConfig() }),
            OtlpEvents.disabledLayer,
            BrowserCrypto.layer,
            Layer.succeed(SqlClient.SqlClient, sql),
          ),
        ),
      );
      const web = HttpRouter.toWebHandler(
        HttpApiBuilder.layer(Api, { openapiPath: "/api/openapi.json" }).pipe(
          Layer.provide(bound),
          HttpRouter.provideRequest(eventStorage),
          HttpRouter.provideRequest(EventsReporting.layer({ serviceName })),
          Layer.provide(Layer.succeed(SqlClient.SqlClient, sql)),
          Layer.provide(HttpServer.layerServices),
        ),
        { disableLogger: true },
      );
      const allowed = actorContext(new Set([permission]));
      const auditAllowed = actorContext(new Set([auditPermission]));
      const denied = actorContext(new Set());
      yield* Effect.addFinalizer(() => Effect.promise(web.dispose));
      const get = (path: string, context = allowed) =>
        Effect.promise(() =>
          web.handler(new Request(`http://test.local/api/${path}`), context),
        );
      const json = (response: Response) =>
        Effect.promise(() => response.json());

      const spec = yield* json(yield* get("openapi.json"));
      expect(spec.paths).toHaveProperty(["/api/events"]);
      expect(spec.paths).toHaveProperty(["/api/events/sessions/{sessionId}"]);
      expect(spec.paths).toHaveProperty(["/api/events/audit"]);
      expect((yield* get("events/audit", allowed)).status).toBe(403);
      expect(
        (yield* get("events/audit?sort=invalid", auditAllowed)).status,
      ).toBe(400);
      expect((yield* get("events", auditAllowed)).status).toBe(403);
      expect(
        (yield* get(
          "events/audit",
          actorContext(new Set([auditPermission]), null),
        )).status,
      ).toBe(403);
      const audit = yield* get("events/audit?pageSize=1", auditAllowed);
      expect(audit.status).toBe(200);
      expect(audit.headers.get("cache-control")).toBe("private, no-store");
      expect(yield* json(audit)).toMatchObject({
        data: [{ eventName: "record.created" }],
        meta: { total: 2, pageCount: 2 },
      });
      expect((yield* get("events", denied)).status).toBe(403);
      expect((yield* get("events/sessions/other-only")).status).toBe(404);
      expect((yield* get("events?startDate=2026-02-31")).status).toBe(400);
      const page = yield* get("events?pageSize=1&startDate=2026-12-12");
      expect(page.status).toBe(200);
      expect(page.headers.get("cache-control")).toBe("private, no-store");
      expect(yield* json(page)).toMatchObject({
        data: [
          {
            id: "server:2",
            name: "search",
            properties: { count: 2, flags: [false] },
          },
        ],
        meta: { page: 0, pageSize: 1, total: 2, pageCount: 2 },
      });
      expect(yield* json(yield* get("events?event=pageview"))).toMatchObject({
        data: [{ id: "server:1", name: "pageview" }],
        meta: { total: 1 },
      });
      expect(
        yield* json(yield* get("events?globalFilter=%20SHARED%20&pageSize=1")),
      ).toMatchObject({
        data: [{ id: "server:2" }],
        meta: { total: 2, pageCount: 2 },
      });
      expect(
        yield* json(yield* get("events?globalFilter=FALSE&event=pageview")),
      ).toMatchObject({
        data: [{ id: "server:1" }],
        meta: { total: 1 },
      });
      expect(yield* json(yield* get("events?globalFilter=%25"))).toMatchObject({
        data: [],
        meta: { total: 0 },
      });
      expect(
        yield* json(yield* get("events/sessions?globalFilter=Montr%C3%A9al")),
      ).toMatchObject({
        data: [{ id: "shared", views: 1, visits: 1 }],
        meta: { total: 1 },
      });
      const detail = yield* json(yield* get("events/sessions/shared"));
      expect(detail.session).toMatchObject({
        views: 1,
        events: 1,
        totalTime: 1,
      });
      expect(detail.activity.map(({ id }: { id: string }) => id)).toEqual([
        "server:1",
        "server:2",
      ]);
      expect(detail.activity[0].properties).not.toHaveProperty("actor.id");

      yield* Effect.gen(function* () {
        const page = yield* EventsList.get({
          scopeKey: Redacted.make("allowed-user"),
          query: {
            page: 0,
            pageSize: 20,
            filters: [{ id: "name", kind: "values", values: ["search"] }],
          },
        });
        expect(page.meta.total).toBe(1);
        expect(page.data[0]?.createdAt.getTime()).toBe(date + 1000);
        const detail = yield* SessionDetail.get({
          scopeKey: Redacted.make("allowed-user"),
          params: { sessionId: "shared" },
        });
        expect(detail.activity).toHaveLength(2);
        expect(
          yield* Effect.flip(
            SessionDetail.get({
              scopeKey: Redacted.make("allowed-user"),
              params: { sessionId: "other-only" },
            }),
          ),
        ).toBe("not-found");
      }).pipe(
        Effect.provide(
          Layer.merge(
            Query.layer(),
            eventsBrowserQueryLayer("http://test.local"),
          ),
        ),
        Effect.provideService(
          FetchHttpClient.Fetch,
          Object.assign(
            (request: RequestInfo | URL, init?: RequestInit) =>
              web.handler(new Request(request, init), allowed),
            { preconnect: () => {} },
          ),
        ),
      );

      const auditOnly = HttpRouter.toWebHandler(
        HttpApiBuilder.layer(AuditOnlyApi).pipe(
          Layer.provide(auditOnlyBound),
          HttpRouter.provideRequest(eventStorage),
          Layer.provide(HttpServer.layerServices),
        ),
        { disableLogger: true },
      );
      yield* Effect.addFinalizer(() => Effect.promise(auditOnly.dispose));
      expect(
        (yield* Effect.promise(() =>
          auditOnly.handler(
            new Request("http://test.local/api/events/sessions"),
            auditAllowed,
          ),
        )).status,
      ).toBe(404);
      const auditPage = yield* AuditLog.get({
        scopeKey: Redacted.make("allowed-user"),
        query: { page: 0, pageSize: 1, eventName: "record.updated" },
      }).pipe(
        Effect.provide(
          Layer.merge(
            Query.layer(),
            auditLogBrowserQueryLayer("http://test.local"),
          ),
        ),
        Effect.provideService(
          FetchHttpClient.Fetch,
          Object.assign(
            (request: RequestInfo | URL, init?: RequestInit) =>
              auditOnly.handler(new Request(request, init), auditAllowed),
            { preconnect: () => {} },
          ),
        ),
      );
      expect(auditPage.meta.total).toBe(1);
      expect(auditPage.data[0]?.attributes).toEqual([
        { key: "app.actor.id", value: { stringValue: "private" } },
        { key: "app.audit.target.name", value: { stringValue: "Record 3" } },
      ]);
    }).pipe(Effect.scoped, Effect.provide(database)),
);
