import { Context, Effect, Layer, Option, Schema } from "effect";
import { SqlClient, SqlSchema } from "effect/sql";
import {
  AnalyticsCount,
  EventRecord,
  EventsQuery,
  SessionActivity,
  SessionIdParams,
  SessionRecord,
  SessionsQuery,
  SessionSummary,
} from "./reporting.schema";

const dayStart = (date: string) => Date.parse(`${date}T00:00:00.000Z`);
const pageResult = <A>(
  query: SessionsQuery,
  data: readonly A[],
  total: number,
) => ({
  data,
  meta: {
    page: query.page,
    pageSize: query.pageSize,
    total,
    pageCount: Math.ceil(total / query.pageSize),
  },
});

export class EventsReporting extends Context.Service<EventsReporting>()(
  "krakstack/EventsReporting",
  {
    make: Effect.fnUntraced(function* ({
      serviceName,
    }: {
      readonly serviceName: string;
    }) {
      const sql = (yield* SqlClient.SqlClient).withoutTransforms();

      // Events persists exactly one OTLP record per row. Scope the projection
      // before reporting, and don't return raw payloads or identity attributes.
      const rows = (organizationId: string) => sql`
        SELECT event_id, source, session_id, event_name, event_type, occurred_at,
          attrs.values AS attributes,
          COALESCE((SELECT jsonb_object_agg(substring(key FROM 5), value)
            FROM jsonb_each(attrs.values)
            WHERE key LIKE 'app.%' AND key NOT LIKE 'app.actor.%'
              AND key NOT LIKE 'app.auth.%' AND key NOT LIKE 'app.event.%'), '{}'::jsonb) AS properties
        FROM events e
        CROSS JOIN LATERAL (
          SELECT jsonb_object_agg(attribute->>'key', CASE
            WHEN attribute->'value' ? 'arrayValue' THEN (
              SELECT COALESCE(jsonb_agg(COALESCE(item->'stringValue', item->'doubleValue',
                item->'boolValue', to_jsonb((item->>'intValue')::numeric))),
                '[]'::jsonb)
              FROM jsonb_array_elements(attribute->'value'->'arrayValue'->'values') item
            )
            ELSE COALESCE(attribute->'value'->'stringValue', attribute->'value'->'doubleValue',
              attribute->'value'->'boolValue', to_jsonb((attribute->'value'->>'intValue')::numeric))
            END) AS values
          FROM jsonb_array_elements(e.payload_json->'resourceLogs'->0->'scopeLogs'->0->'logRecords'->0->'attributes') attribute
        ) attrs
        WHERE e.service_name = ${serviceName} AND e.organization_id = ${organizationId}
          AND attrs.values->>'app.event.category' = 'analytics'`;

      const sessions = (rowsQuery: ReturnType<typeof rows>) => {
        const latest = (key: string) => sql`
          (array_agg(attributes->>${key} ORDER BY occurred_at DESC, source, event_id DESC)
            FILTER (WHERE NULLIF(BTRIM(attributes->>${key}), '') IS NOT NULL))[1]`;
        return sql`
          SELECT session_id AS id, ${latest("browser.name")} AS browser,
            ${latest("os.name")} AS os, ${latest("device.type")} AS device,
            NULL::text AS screen, ${latest("browser.language")} AS language,
            ${latest("geo.country.iso_code")} AS country, ${latest("geo.region.iso_code")} AS region,
            ${latest("geo.locality.name")} AS city, NULL::text AS hostname, NULL::text AS "distinctId",
            to_timestamp(MIN(occurred_at)/1000) AS "firstAt",
            to_timestamp(MAX(occurred_at)/1000) AS "lastAt",
            1::integer AS visits, COUNT(*) FILTER (WHERE event_type = 'page')::integer AS views,
            COUNT(*) FILTER (WHERE event_type <> 'page')::integer AS events,
            FLOOR((MAX(occurred_at)-MIN(occurred_at))/1000)::integer AS "totalTime"
          FROM (${rowsQuery}) a WHERE session_id IS NOT NULL GROUP BY session_id`;
      };
      const readPage = <A extends typeof EventRecord | typeof SessionSummary>(
        query: SessionsQuery,
        relation: ReturnType<typeof rows>,
        schema: A,
        select: ReturnType<typeof rows>,
        order: ReturnType<typeof rows>,
      ) =>
        Effect.gen(function* () {
          const { total } = yield* SqlSchema.findOne({
            Request: Schema.Void,
            Result: AnalyticsCount,
            execute: () =>
              sql`SELECT COUNT(*)::integer AS total FROM (${relation}) visible`,
          })();
          const offset = query.page * query.pageSize;
          const data =
            offset >= total
              ? []
              : yield* SqlSchema.findAll({
                  Request: Schema.Void,
                  Result: schema,
                  execute: () => sql`SELECT ${select} FROM (${relation}) visible
            ORDER BY ${order} LIMIT ${query.pageSize} OFFSET ${offset}`,
                })();
          return pageResult<A["Type"]>(query, data, total);
        });

      const listEvents = Effect.fn("EventsReporting.listEvents")(
        function* (input: {
          readonly organizationId: string;
          readonly query: EventsQuery;
        }) {
          const { organizationId, query } = input;
          const dates = (from?: string, to?: string) => [
            ...(from === undefined
              ? []
              : [sql`occurred_at >= ${dayStart(from)}`]),
            ...(to === undefined
              ? []
              : [sql`occurred_at < ${dayStart(to) + 86_400_000}`]),
          ];
          const search = query.globalFilter?.trim();
          const conditions = [
            sql`TRUE`,
            ...dates(query.startDate, query.endDate),
            ...(query.event === undefined
              ? []
              : [sql`event_name = ${query.event}`]),
            ...(search
              ? [
                  sql`(
                  strpos(lower(concat_ws(' ', event_name, session_id, attributes->>'url.path')), lower(${search})) > 0
                  OR EXISTS (SELECT 1 FROM jsonb_each_text(properties) p
                    WHERE strpos(lower(p.value), lower(${search})) > 0)
                )`,
                ]
              : []),
            ...(query.filters ?? []).flatMap((filter) => {
              if (filter.id === "createdAt" && filter.kind === "date")
                return dates(filter.from, filter.to);
              if (filter.id === "name" && filter.kind === "values")
                return [
                  sql.or(
                    filter.values.map((value) => sql`event_name = ${value}`),
                  ),
                ];
              return [];
            }),
          ];
          return yield* readPage(
            query,
            sql`SELECT * FROM (${rows(organizationId)}) a WHERE ${sql.and(conditions)}`,
            EventRecord,
            sql`source || ':' || event_id AS id, session_id AS "sessionId", event_name AS name,
            COALESCE(attributes->>'url.path','') AS "urlPath",
            to_timestamp(occurred_at/1000) AS "createdAt", properties`,
            sql`occurred_at DESC, source, event_id DESC`,
          );
        },
      );
      const listSessions = Effect.fn("EventsReporting.listSessions")(
        function* (input: {
          readonly organizationId: string;
          readonly query: SessionsQuery;
        }) {
          const { organizationId, query } = input;
          const filter = query.globalFilter?.trim();
          const predicate = filter
            ? sql`strpos(lower(concat_ws(' ', id, city, region, country, browser, os, device)), lower(${filter})) > 0`
            : sql`TRUE`;
          return yield* readPage(
            query,
            sql`SELECT * FROM (${sessions(rows(organizationId))}) s WHERE ${predicate}`,
            SessionSummary,
            sql`*`,
            sql`"lastAt" DESC, id`,
          );
        },
      );
      const getSession = Effect.fn("EventsReporting.getSession")(
        function* (input: {
          readonly organizationId: string;
          readonly params: SessionIdParams;
        }) {
          const activityRows = sql`SELECT * FROM (${rows(input.organizationId)}) a
          WHERE session_id = ${input.params.sessionId}`;
          const session = yield* SqlSchema.findOneOption({
            Request: Schema.Void,
            Result: SessionRecord,
            execute: () => sessions(activityRows),
          })();
          if (Option.isNone(session)) return null;
          const activity = yield* SqlSchema.findAll({
            Request: Schema.Void,
            Result: SessionActivity,
            execute: () => sql`SELECT source || ':' || event_id AS id,
            CASE WHEN event_type = 'page' THEN 'pageview' ELSE event_name END AS type,
            event_name AS name, COALESCE(attributes->>'url.path','') AS "urlPath",
            NULL::text AS "urlQuery", attributes->>'url.referrer' AS "referrerDomain",
            session_id AS "visitId", properties, to_timestamp(occurred_at/1000) AS "createdAt"
            FROM (${activityRows}) a ORDER BY occurred_at, source, event_id`,
          })();
          return { session: session.value, activity };
        },
      );

      return { listEvents, listSessions, getSession };
    }),
  },
) {
  /** Provide the migrated PostgreSQL database used by Events. */
  static layer(options: { readonly serviceName: string }) {
    return Layer.effect(this, this.make(options));
  }
}
