import { Effect } from "effect";
import { HttpEffect, HttpServerResponse } from "effect/http";
import { HttpApiError } from "effect/http-api";
import { CurrentActor } from "@/lib/access";
import { Events } from "./index";
import { EventsReporting } from "./reporting";
import type { EventQuery } from "./schema";
import type {
  EventsQuery,
  SessionIdParams,
  SessionsQuery,
} from "./reporting.schema";

const authorize = (readPermission: string) =>
  Effect.gen(function* () {
    const actor = yield* CurrentActor;
    if (!actor.organizationId || !actor.permissions.has(readPermission))
      return yield* new HttpApiError.Forbidden();
    yield* HttpEffect.appendPreResponseHandler((_, response) =>
      Effect.succeed(
        HttpServerResponse.setHeader(
          response,
          "cache-control",
          "private, no-store",
        ),
      ),
    );
    return actor.organizationId;
  });

const storageError = () => new HttpApiError.InternalServerError();

// Return the fields used by both audit tables, not arbitrary telemetry or properties.
const auditTableAttributes = new Set([
  "log.record.uid",
  "app.actor.type",
  "app.actor.id",
  "user.id",
  "user.full_name",
  "user.name",
  "user.email",
  "app.audit.target.id",
  "app.audit.target.name",
  "app.audit.target.type",
  "app.auth.impersonator.id",
  "app.auth.method",
]);

export const makeListAuditHandler =
  (readPermission: string) =>
  ({ query }: { query: EventQuery }) =>
    Effect.gen(function* () {
      const organizationId = yield* authorize(readPermission);
      const events = yield* Events;
      const page = yield* events
        .list({
          ...query,
          organizationId,
          category: "audit",
        })
        .pipe(Effect.mapError(storageError));
      return {
        meta: page.meta,
        data: page.data.map(({ eventName, timeUnixNano, attributes }) => ({
          eventName,
          timeUnixNano,
          attributes: attributes.filter(({ key }) =>
            auditTableAttributes.has(key),
          ),
        })),
      };
    });

export const eventsApiHandlers = (permissions: {
  readonly analyticsRead: string;
  readonly auditRead: string;
}) => {
  const analytics = Effect.gen(function* () {
    const organizationId = yield* authorize(permissions.analyticsRead);
    const reporting = yield* EventsReporting;
    return { organizationId, reporting };
  });
  return {
    listAudit: makeListAuditHandler(permissions.auditRead),
    listEvents: ({ query }: { query: EventsQuery }) =>
      analytics.pipe(
        Effect.flatMap(({ organizationId, reporting }) =>
          reporting
            .listEvents({ organizationId, query })
            .pipe(Effect.mapError(storageError)),
        ),
      ),
    listSessions: ({ query }: { query: SessionsQuery }) =>
      analytics.pipe(
        Effect.flatMap(({ organizationId, reporting }) =>
          reporting
            .listSessions({ organizationId, query })
            .pipe(Effect.mapError(storageError)),
        ),
      ),
    getSession: ({ params }: { params: SessionIdParams }) =>
      analytics.pipe(
        Effect.flatMap(({ organizationId, reporting }) =>
          reporting.getSession({ organizationId, params }).pipe(
            Effect.mapError(storageError),
            Effect.filterOrFail(
              (session) => session !== null,
              () => new HttpApiError.NotFound(),
            ),
          ),
        ),
      ),
  };
};
