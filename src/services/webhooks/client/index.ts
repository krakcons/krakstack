import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  WebhookDeliveryQuerySchema,
  WebhookDeliveryTableHtmlPropsSchema,
  type WebhookDeliveryRow,
  type WebhookDeliverySharedProps,
} from "./schema";

const translations = {
  en: {
    identifier: "ID",
    event: "Event",
    status: "Status",
    pending: "Pending",
    success: "Success",
    failed: "Failed",
    retries: "Retries",
    retryAt: "Next retry",
    errorUnavailable: "Error details unavailable",
    payload: "Payload",
    viewPayload: "View JSON",
    createdAt: "Created",
    completedAt: "Completed",
    search: "Search",
    allEvents: "All events",
    allStatuses: "All statuses",
    loading: "Loading deliveries…",
    empty: "No deliveries",
    error: "Deliveries could not be loaded.",
    close: "Close",
    export: "Export CSV",
    links: "Links",
  },
  fr: {
    identifier: "Identifiant",
    event: "Événement",
    status: "Statut",
    pending: "En attente",
    success: "Réussite",
    failed: "Échec",
    retries: "Tentatives",
    retryAt: "Prochaine tentative",
    errorUnavailable: "Détails de l’erreur indisponibles",
    payload: "Données",
    viewPayload: "Voir le JSON",
    createdAt: "Créé",
    completedAt: "Terminé",
    search: "Rechercher",
    allEvents: "Tous les événements",
    allStatuses: "Tous les statuts",
    loading: "Chargement des livraisons…",
    empty: "Aucune livraison",
    error: "Impossible de charger les livraisons.",
    close: "Fermer",
    export: "Exporter en CSV",
    links: "Liens",
  },
};
export type WebhookDeliveryMessages = Omit<
  typeof translations.en,
  | "search"
  | "allEvents"
  | "allStatuses"
  | "loading"
  | "empty"
  | "error"
  | "close"
  | "export"
  | "links"
>;
export const webhookDeliveryMessages = (
  locale: string,
  messages?: WebhookDeliverySharedProps["messages"],
) => {
  const base = locale.split("-")[0] ?? locale;
  return {
    ...(base === "fr" ? translations.fr : translations.en),
    ...messages?.[base],
    ...messages?.[locale],
  };
};

/** A failed attempt remains failed while its next retry is pending. */
export const webhookDeliveryStatus = (
  delivery: Pick<WebhookDeliveryRow, "status" | "retries">,
) =>
  delivery.status === "pending" && delivery.retries > 0
    ? "failed"
    : delivery.status;

export const webhookDeliveryStatusDetails = (
  delivery: WebhookDeliveryRow,
  labels: WebhookDeliveryMessages,
  dates: Intl.DateTimeFormat,
) =>
  webhookDeliveryStatus(delivery) === "failed"
    ? [
        delivery.error ?? labels.errorUnavailable,
        `${labels.retries}: ${delivery.retries}`,
        ...(delivery.status === "pending"
          ? [`${labels.retryAt}: ${dates.format(delivery.retryAt)}`]
          : []),
      ].join(" · ")
    : undefined;

const Filter = Schema.Literals(["event", "status"]).annotate({
  identifier: "WebhookDeliveryFilter",
});

export const WebhookDeliveryTableMessage = UiSchema.TaggedEnum({
  OpenPayload: { id: Schema.String },
  ClosePayload: {},
  OpenFilter: { filter: Filter },
  CloseFilter: { filter: Filter },
  QueryChanged: { query: WebhookDeliveryQuerySchema },
  ExportRequested: {},
});
const Events = UiSchema.TaggedEnum({
  QueryChanged: { query: WebhookDeliveryQuerySchema },
  ExportRequested: { query: WebhookDeliveryQuerySchema },
});
export const webhookDeliveryTableOptions = {
  name: "WebhookDeliveryTable",
  props: WebhookDeliveryTableHtmlPropsSchema,
  model: Schema.Struct({
    selectedId: Schema.NullOr(Schema.String),
    openFilter: Schema.NullOr(Filter),
  }),
  message: WebhookDeliveryTableMessage,
  events: Events,
  restore: false,
} as const;
type Model = typeof webhookDeliveryTableOptions.model.Type;
type Message = typeof WebhookDeliveryTableMessage.Type;
type Event = typeof Events.Type;
type Props = typeof WebhookDeliveryTableHtmlPropsSchema.Type;

const update: (
  context: Component.Update<Model, Message, Event, Props>,
  message: Message,
) => Model | Component.Step<Model, Message, Event> = Component.define(
  webhookDeliveryTableOptions,
).update({
  OpenPayload: ($, { id }) =>
    $.props.entries.some((row) => row.id === id)
      ? $.evolve({ selectedId: id, openFilter: null })
      : $.model,
  ClosePayload: ($) => $.evolve({ selectedId: null }),
  OpenFilter: ($, { filter }) => $.evolve({ openFilter: filter }),
  CloseFilter: ($, { filter }) =>
    $.model.openFilter === filter ? $.evolve({ openFilter: null }) : $.model,
  QueryChanged: ($, { query }) => $.emit(Events.QueryChanged({ query })),
  ExportRequested: ($) =>
    $.props.canExport
      ? $.emit(Events.ExportRequested({ query: $.props.query }))
      : $.model,
});

export const webhookDeliveryTableBehaviours = {
  init: (): Model => ({ selectedId: null, openFilter: null }),
  update,
};
