import { resolveEventsMessages } from "../table";
import { Component } from "effect/ui";
import { EventsList } from "../../index";
import { initList, ListMessage, ListState } from "../list-model";
import { EventsTableQueryProps } from "./schema";
import type { EventsTableProps } from "./schema";

export const eventsTableOptions = {
  name: "EventsTableQueryView",
  props: EventsTableQueryProps,
  model: ListState,
  message: ListMessage,
  events: ListMessage,
  queries: {
    page: {
      query: EventsList,
      args: ({
        props,
        model,
      }: {
        props: EventsTableQueryProps;
        model: ListState;
      }) => ({
        scopeKey: props.scopeKey,
        ...(props.locale === undefined ? {} : { locale: props.locale }),
        query: {
          page: model.page,
          pageSize: model.pageSize,
          filters: model.filters,
          globalFilter: model.globalFilter,
        },
      }),
      dropPrevious: true,
      restore: false,
    },
  },
  restore: false,
} as const;
type Queries = { readonly page: Component.QueryOne<typeof EventsList> };
export const eventsTableBehaviours: {
  init: typeof initList;
  update: (
    context: Component.Update<
      ListState,
      ListMessage,
      ListMessage,
      EventsTableQueryProps,
      Queries
    >,
    message: ListMessage,
  ) =>
    | Component.Step<ListState, ListMessage, ListMessage, never, Queries>
    | ListState;
} = {
  init: initList,
  update: Component.define(eventsTableOptions).update({
    StateChanged: ($, event) => $.set(event.state).emit(event),
    OpenSession: ($, event) => $.emit(event),
  }),
};

const defaultMessages = {
  en: {
    title: "Events",
    type: "Type",
    session: "Session",
    data: "Data",
    date: "Date",
    error: "Couldn't load events.",
    empty: "No events.",
  },
  fr: {
    title: "Événements",
    type: "Type",
    session: "Session",
    data: "Données",
    date: "Date",
    error: "Impossible de charger les événements.",
    empty: "Aucun événement.",
  },
};
export const eventLabels = (
  locale?: string,
  messages?: EventsTableProps["messages"],
) => resolveEventsMessages(defaultMessages, locale, messages);

export const eventRows = (props: EventsTableProps) =>
  props.events.map((event) => ({
    id: event.id,
    name: event.name,
    sessionId: event.sessionId,
    createdAt: event.createdAt.getTime(),
    data:
      (props.dataById && Object.hasOwn(props.dataById, event.id)
        ? props.dataById[event.id]
        : undefined) ??
      Object.entries(event.properties).flatMap(([key, value]) =>
        value === null ||
        value === "" ||
        (Array.isArray(value) && value.length === 0)
          ? []
          : [
              {
                value: key,
                label: `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`,
              },
            ],
      ),
  }));
