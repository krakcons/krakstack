import { eventRows } from "../events-table";
import { Cause, Option, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { SessionDetail } from "../../index";
import { resolveEventsMessages } from "../table";
import { SessionDetailsQueryProps } from "./schema";
import type { EventsTableProps } from "../events-table/schema";
import type { SessionDetailsProps } from "./schema";

export const sessionDetailsOptions = {
  name: "SessionDetailsQueryView",
  props: SessionDetailsQueryProps,
  model: Schema.Null,
  message: Schema.Never,
  queries: {
    detail: {
      query: SessionDetail,
      args: ({ props }: { props: SessionDetailsQueryProps }) => ({
        scopeKey: props.scopeKey,
        ...(props.locale === undefined ? {} : { locale: props.locale }),
        params: { sessionId: props.sessionId },
      }),
      dropPrevious: true,
      restore: false,
    },
  },
  restore: false,
} as const;
export const sessionDetailsBehaviours = {
  init: () => null,
  update: () => null,
};
export const sessionDetailsResult = (
  copy: ReturnType<typeof sessionDetailsMessages>,
  result: AsyncResult.AsyncResult<
    typeof SessionDetail.success.Type,
    typeof SessionDetail.error.Type
  >,
) =>
  AsyncResult.match(result, {
    onInitial: () => ({ status: "loading" as const, text: copy.loading }),
    onFailure: ({ cause }) => ({
      status: "error" as const,
      text: Option.contains(Cause.findErrorOption(cause), "not-found")
        ? copy.notFound
        : copy.error,
    }),
    onSuccess: ({ value }) => ({ status: "success" as const, detail: value }),
  });

const messages = {
  en: {
    overview: "Session overview",
    activity: "Session activity",
    firstSeen: "First seen",
    lastSeen: "Last seen",
    location: "Location",
    environment: "Environment",
    visits: "Visits",
    views: "Page views",
    events: "Events",
    duration: "Duration",
    pageView: "Page view",
    path: "Path",
    referrer: "Referrer",
    empty: "No activity for this session.",
    loading: "Loading session…",
    notFound: "Session not found.",
    error: "Couldn't load the session.",
  },
  fr: {
    overview: "Aperçu de la session",
    activity: "Activité de la session",
    firstSeen: "Première activité",
    lastSeen: "Dernière activité",
    location: "Lieu",
    environment: "Environnement",
    visits: "Visites",
    views: "Pages vues",
    events: "Événements",
    duration: "Durée",
    pageView: "Page vue",
    path: "Chemin",
    referrer: "Site référent",
    empty: "Aucune activité pour cette session.",
    loading: "Chargement de la session…",
    notFound: "Session introuvable.",
    error: "Impossible de charger la session.",
  },
};
export const sessionDetailsMessages = (
  locale?: string,
  overrides?: SessionDetailsProps["messages"],
) => resolveEventsMessages(messages, locale, overrides);

export const sessionDetails = (props: SessionDetailsProps, locale: string) => {
  const text = sessionDetailsMessages(locale, props.messages);
  const { session } = props;
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const number = new Intl.NumberFormat(locale);
  const seconds = session.totalTime;
  const units = [
    ["hour", Math.floor(seconds / 3600)],
    ["minute", Math.floor((seconds % 3600) / 60)],
    ["second", seconds % 60],
  ] as const;
  const duration = units
    .filter(
      ([unit, value]) => value > 0 || (unit === "second" && seconds === 0),
    )
    .map(([unit, value]) =>
      new Intl.NumberFormat(locale, {
        style: "unit",
        unit,
        unitDisplay: "short",
      }).format(value),
    )
    .join(" ");
  const metrics = [
    {
      key: "firstSeen",
      label: text.firstSeen,
      value: date.format(session.firstAt),
    },
    {
      key: "lastSeen",
      label: text.lastSeen,
      value: date.format(session.lastAt),
    },
    {
      key: "location",
      label: text.location,
      value:
        [session.city, session.region, session.country]
          .filter(Boolean)
          .join(", ") || "—",
    },
    {
      key: "environment",
      label: text.environment,
      value:
        [session.browser, session.os, session.device, session.screen]
          .filter(Boolean)
          .join(" · ") || "—",
    },
    { key: "visits", label: text.visits, value: number.format(session.visits) },
    { key: "views", label: text.views, value: number.format(session.views) },
    { key: "events", label: text.events, value: number.format(session.events) },
    { key: "duration", label: text.duration, value: duration },
  ] as const;

  const table: EventsTableProps = {
    label: text.activity,
    locale,
    showSession: false,
    status: { empty: text.empty },
    names: [
      ...(props.names ?? []),
      ...(props.names?.some(({ value }) => value === "pageview")
        ? []
        : [{ value: "pageview", label: text.pageView }]),
    ],
    ...(props.dataById && { dataById: props.dataById }),
    events: props.activity.map((entry) => ({
      id: entry.id,
      name: entry.type === "pageview" ? "pageview" : entry.name || entry.type,
      sessionId: null,
      urlPath: entry.urlPath,
      createdAt: entry.createdAt,
      properties: entry.properties,
    })),
  };
  const dataById = Object.fromEntries(
    eventRows(table).map(({ id, data }, index) => {
      const entry = props.activity[index];
      return [
        id,
        [
          ...data,
          ...(entry.urlPath
            ? [
                {
                  value: "activity:path",
                  label: `${text.path}: ${entry.urlPath}${entry.urlQuery ? `?${entry.urlQuery}` : ""}`,
                },
              ]
            : []),
          ...(entry.referrerDomain
            ? [
                {
                  value: "activity:referrer",
                  label: `${text.referrer}: ${entry.referrerDomain}`,
                },
              ]
            : []),
        ],
      ];
    }),
  );
  return { text, metrics, table: { ...table, dataById } };
};
