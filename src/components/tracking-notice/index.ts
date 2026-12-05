import { Effect, Queue, Schema, Stream } from "effect";
import { Command, Component, Subscription, UiSchema } from "effect/ui";
import {
  analyticsConsentSnapshot,
  saveAnalyticsPreference,
  subscribeAnalyticsConsent,
} from "@/services/opentelemetry/consent";
import {
  TrackingNoticePropsSchema,
  type TrackingNoticeMessages,
  type TrackingNoticeProps,
} from "./schema";

export const TrackingChoice = Schema.Literals(["accepted", "declined"]);
type TrackingChoice = typeof TrackingChoice.Type;

export interface TrackingNoticePreferenceStore {
  readonly subscribe: (listener: () => void) => () => void;
  readonly getSnapshot: () => string;
  readonly save: (choice: TrackingChoice) => boolean;
}

export const browserPreferences: TrackingNoticePreferenceStore = {
  subscribe: subscribeAnalyticsConsent,
  getSnapshot: analyticsConsentSnapshot,
  save: saveAnalyticsPreference,
};

class ConsentStorageError extends Schema.TaggedError<
  ConsentStorageError,
  { readonly brand: unique symbol }
>()("ConsentStorageError", {}) {}

const defaultMessages = {
  en: {
    preferences: "Analytics preferences",
    title: "Help us improve this site",
    description:
      "With your permission, we use visits and activity on this site to learn what’s helpful and make it better. It’s your choice.",
    learnMore: "Learn more",
    details:
      "If you accept, we’ll learn which pages are helpful and how people use the site so we can improve it. We’ll remember your choice for six months. You can change your mind at any time in Analytics preferences.",
    essential:
      "If you decline, we won’t collect this usage data. Anonymous error reports and records needed to keep the site safe and working stay on either way.",
    privacy: "Privacy policy",
    accept: "Accept analytics",
    decline: "Decline analytics",
    close: "Close",
    blocked:
      "Your browser asks us not to track, so usage analytics is off. Your saved choice hasn’t changed.",
    accepted: "You’ve allowed usage analytics. You can turn it off below.",
    declined:
      "You’ve declined usage analytics. You can change your choice below.",
    pending: "Usage analytics is off unless you choose to accept.",
    error:
      "We could not save your preference. Check that cookies are allowed and try again.",
  },
  fr: {
    preferences: "Préférences de mesure d’audience",
    title: "Aidez-nous à améliorer ce site",
    description:
      "Avec votre permission, nous utilisons les visites et l’activité sur ce site pour comprendre ce qui vous est utile et l’améliorer. C’est vous qui décidez.",
    learnMore: "En savoir plus",
    details:
      "Si vous acceptez, nous pourrons comprendre quelles pages sont utiles et comment le site est utilisé pour l’améliorer. Nous mémoriserons votre choix pendant six mois. Vous pouvez changer d’avis à tout moment dans les préférences de mesure d’audience.",
    essential:
      "Si vous refusez, nous ne recueillerons pas ces données d’utilisation. Les rapports d’erreur anonymes et les données nécessaires à la sécurité et au bon fonctionnement du site restent actifs dans tous les cas.",
    privacy: "Politique de confidentialité",
    accept: "Accepter la mesure d’audience",
    decline: "Refuser la mesure d’audience",
    close: "Fermer",
    blocked:
      "Votre navigateur nous demande de ne pas vous suivre : la mesure d’audience est donc désactivée. Votre choix enregistré n’a pas changé.",
    accepted:
      "Vous avez accepté la mesure d’audience. Vous pouvez la désactiver ci-dessous.",
    declined:
      "Vous avez refusé la mesure d’audience. Vous pouvez changer votre choix ci-dessous.",
    pending:
      "La mesure d’audience reste désactivée tant que vous ne l’acceptez pas.",
    error:
      "Impossible d’enregistrer votre préférence. Vérifiez que les témoins sont autorisés et réessayez.",
  },
} satisfies Record<string, TrackingNoticeMessages>;

export const trackingNoticeMessages = (
  locale: string,
  overrides?: TrackingNoticeProps["messages"],
): TrackingNoticeMessages => {
  const defaults =
    locale.split("-")[0] === "fr" ? defaultMessages.fr : defaultMessages.en;
  return {
    ...defaults,
    ...Object.fromEntries(
      Object.entries(overrides ?? {}).filter(
        ([, value]) => value !== undefined,
      ),
    ),
  };
};

export const trackingNoticeStatus = (
  snapshot: string,
  labels: TrackingNoticeMessages,
) =>
  snapshot === "blocked"
    ? labels.blocked
    : snapshot.startsWith("accepted:")
      ? labels.accepted
      : snapshot.startsWith("declined:")
        ? labels.declined
        : labels.pending;

export const TrackingNoticeMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Dismissed: {},
  ChoiceRequested: { choice: TrackingChoice },
  Saved: { success: Schema.Boolean },
  SnapshotChanged: { snapshot: Schema.String },
});

export const trackingNoticeOptions = {
  name: "TrackingNotice",
  props: TrackingNoticePropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    dismissed: Schema.Boolean,
    failed: Schema.Boolean,
    snapshot: Schema.String,
  }).annotate({ identifier: "TrackingNoticeModel" }),
  message: TrackingNoticeMessage,
  restore: false,
} as const;

type Model = typeof trackingNoticeOptions.model.Type;
type Message = typeof TrackingNoticeMessage.Type;

export const trackingNoticeBehaviours = (
  preferences: TrackingNoticePreferenceStore,
) => {
  const watch = Subscription.make(
    "TrackingNotice/Watch",
    Stream.callback<Message>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const notify = () => {
            Queue.offerUnsafe(
              queue,
              TrackingNoticeMessage.SnapshotChanged({
                snapshot: preferences.getSnapshot(),
              }),
            );
          };
          const unsubscribe = preferences.subscribe(notify);
          notify();
          return unsubscribe;
        }),
        (unsubscribe) => Effect.sync(unsubscribe),
      ),
    ),
  );
  const Save = Command.make(
    "TrackingNotice/Save",
    { args: { choice: TrackingChoice } },
    ({ choice }) =>
      Effect.try({
        try: () =>
          !(choice === "accepted" && preferences.getSnapshot() === "blocked") &&
          preferences.save(choice),
        catch: () => new ConsentStorageError(),
      }).pipe(
        Effect.orElseSucceed(() => false),
        Effect.map((success) => TrackingNoticeMessage.Saved({ success })),
      ),
  );

  const update: (
    context: Component.Update<Model, Message, never, TrackingNoticeProps>,
    message: Message,
  ) => Model | Component.Step<Model, Message, never> = Component.define(
    trackingNoticeOptions,
  ).update({
    Opened: ($) => $.evolve({ open: true, failed: false }),
    Closed: ($) => $.evolve({ open: false }),
    Dismissed: ($) => $.evolve({ dismissed: true }),
    ChoiceRequested: ($, { choice }) => $.run(Save.make({ choice })),
    Saved: ($, { success }) =>
      $.evolve({ failed: !success, open: !success && $.model.open }),
    SnapshotChanged: ($, { snapshot }) => $.evolve({ snapshot }),
  });

  return {
    init: (): Model => ({
      open: false,
      dismissed: false,
      failed: false,
      snapshot: "server",
    }),
    update,
    subscriptions: () => [watch],
  };
};
