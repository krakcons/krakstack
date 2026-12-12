import { resolveEventsMessages } from "../table";
import { Component } from "effect/ui";
import { SessionsList } from "../../index";
import { initList, ListMessage, ListState } from "../list-model";
import { SessionsTableQueryProps } from "./schema";
import type { SessionsTableProps } from "./schema";

export const sessionsTableOptions = {
  name: "SessionsTableQueryView",
  props: SessionsTableQueryProps,
  model: ListState,
  message: ListMessage,
  events: ListMessage,
  queries: {
    page: {
      query: SessionsList,
      args: ({
        props,
        model,
      }: {
        props: SessionsTableQueryProps;
        model: ListState;
      }) => ({
        scopeKey: props.scopeKey,
        query: {
          page: model.page,
          pageSize: model.pageSize,
          globalFilter: model.globalFilter,
        },
      }),
      dropPrevious: true,
      restore: false,
    },
  },
  restore: false,
} as const;
type Queries = { readonly page: Component.QueryOne<typeof SessionsList> };
export const sessionsTableBehaviours: {
  init: typeof initList;
  update: (
    context: Component.Update<
      ListState,
      ListMessage,
      ListMessage,
      SessionsTableQueryProps,
      Queries
    >,
    message: ListMessage,
  ) =>
    | Component.Step<ListState, ListMessage, ListMessage, never, Queries>
    | ListState;
} = {
  init: initList,
  update: Component.define(sessionsTableOptions).update({
    StateChanged: ($, event) => $.set(event.state).emit(event),
    OpenSession: ($, event) => $.emit(event),
  }),
};

const defaultMessages = {
  fr: {
    title: "Sessions",
    error: "Impossible de charger les sessions.",
    empty: "Aucune session.",
    session: "Session",
    location: "Lieu",
    device: "Environnement",
    visits: "Visites",
    views: "Vues",
    lastSeen: "Dernière activité",
  },
  en: {
    title: "Sessions",
    error: "Couldn't load sessions.",
    empty: "No sessions.",
    session: "Session",
    location: "Location",
    device: "Environment",
    visits: "Visits",
    views: "Views",
    lastSeen: "Last seen",
  },
};
export const sessionLabels = (
  locale?: string,
  messages?: SessionsTableProps["messages"],
) => resolveEventsMessages(defaultMessages, locale, messages);

export const sessionReference = (id: string) => ({
  label: id,
  imageSrc: identiconImage(id, "face"),
});

export const sessionRows = (props: SessionsTableProps) =>
  props.sessions.map((session) => ({
    id: session.id,
    location:
      props.locationById && Object.hasOwn(props.locationById, session.id)
        ? (props.locationById[session.id] ?? "")
        : [session.city, session.region, session.country]
            .filter(Boolean)
            .join(", "),
    device: [session.browser, session.os, session.device].flatMap(
      (label, index) => (label ? [{ value: String(index), label }] : []),
    ),
    visits: session.visits,
    views: session.views,
    lastAt: session.lastAt.getTime(),
  }));
import { identiconImage } from "@/components/identicon";
