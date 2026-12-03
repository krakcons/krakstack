import { Effect, Redacted, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import {
  ErrorComponentHtmlPropsSchema,
  type ErrorComponentMessageTranslations,
  type ErrorComponentMessages,
} from "./schema";

const defaults = {
  en: {
    title: "Unable to load this page",
    description:
      "Something went wrong while loading this page. Please try again.",
    retry: "Try again",
    home: "Go to homepage",
    copy: "Copy error details",
    copied: "Error details copied",
    copyFailed: "Copy failed. Select and copy the details below.",
    details: "Error details",
    errorLabel: "Error",
    messageLabel: "Message",
    pageLabel: "Page",
    timeLabel: "Time",
    languageLabel: "Language",
    appLabel: "Application",
    versionLabel: "Version",
    referenceLabel: "Reference",
  },
  fr: {
    title: "Impossible de charger cette page",
    description:
      "Une erreur est survenue lors du chargement de cette page. Veuillez réessayer.",
    retry: "Réessayer",
    home: "Retour à l'accueil",
    copy: "Copier les détails de l'erreur",
    copied: "Détails de l'erreur copiés",
    copyFailed:
      "La copie a échoué. Sélectionnez et copiez les détails ci-dessous.",
    details: "Détails de l'erreur",
    errorLabel: "Erreur",
    messageLabel: "Message",
    pageLabel: "Page",
    timeLabel: "Date",
    languageLabel: "Langue",
    appLabel: "Application",
    versionLabel: "Version",
    referenceLabel: "Référence",
  },
};

export const errorComponentMessages = (
  locale: string,
  messages?: ErrorComponentMessageTranslations,
): ErrorComponentMessages => {
  const base = locale.split("-")[0] ?? locale;
  return {
    ...(base === "fr" ? defaults.fr : defaults.en),
    ...messages?.[base],
    ...messages?.[locale],
  };
};

type Props = typeof ErrorComponentHtmlPropsSchema.Type;
export const errorComponentReport = (
  {
    error,
    diagnostics,
    pathname,
  }: Pick<Props, "error" | "diagnostics" | "pathname">,
  labels: ErrorComponentMessages,
  locale: string,
  reportedAt: string,
) =>
  [
    `${labels.errorLabel}: ${error?.name ?? labels.errorLabel}`,
    `${labels.messageLabel}: ${error?.message?.trim() || labels.description}`,
    "",
    `${labels.pageLabel}: ${pathname.split(/[?#]/, 1)[0]}`,
    `${labels.timeLabel}: ${reportedAt}`,
    `${labels.languageLabel}: ${locale}`,
    ...(diagnostics?.app ? [`${labels.appLabel}: ${diagnostics.app}`] : []),
    ...(diagnostics?.version
      ? [`${labels.versionLabel}: ${diagnostics.version}`]
      : []),
    ...(diagnostics?.reference
      ? [`${labels.referenceLabel}: ${diagnostics.reference}`]
      : []),
  ].join("\n");

const Report = Schema.Redacted(Schema.String, { disallowJsonEncode: true });
export const ErrorComponentMessage = UiSchema.TaggedEnum({
  Retry: {},
  Copy: { report: Report },
  Copied: { report: Report, success: Schema.Boolean },
});
export const ErrorComponentEvents = UiSchema.TaggedEnum({ Retry: {} });
const CopyReport = Command.make(
  "error-component/CopyReport",
  { args: { report: Report }, mode: "switch" },
  ({ report }) =>
    Effect.tryPromise(() =>
      navigator.clipboard.writeText(Redacted.value(report)),
    ).pipe(
      Effect.match({
        onSuccess: () =>
          ErrorComponentMessage.Copied({ report, success: true }),
        onFailure: () =>
          ErrorComponentMessage.Copied({ report, success: false }),
      }),
    ),
);
export const errorComponentOptions = {
  name: "ErrorComponent",
  props: ErrorComponentHtmlPropsSchema,
  model: Schema.Struct({
    reportedAt: Schema.String,
    copied: Schema.NullOr(
      Schema.Struct({ report: Report, success: Schema.Boolean }),
    ),
  }),
  message: ErrorComponentMessage,
  events: ErrorComponentEvents,
  restore: false,
} as const;
type Model = typeof errorComponentOptions.model.Type;
type Message = typeof ErrorComponentMessage.Type;
type Events = typeof ErrorComponentEvents.Type;

const update: (
  context: Component.Update<Model, Message, Events, Props>,
  message: Message,
) => Model | Component.Step<Model, Message, Events> = Component.define(
  errorComponentOptions,
).update({
  Retry: ($) =>
    $.props.retryable === false
      ? $.model
      : $.emit(ErrorComponentEvents.Retry()),
  Copy: ($, { report }) => $.run(CopyReport.make({ report })),
  Copied: ($, { report, success }) => $.evolve({ copied: { report, success } }),
});

export const errorComponentBehaviours = {
  init: (): Model => ({ reportedAt: new Date().toISOString(), copied: null }),
  update,
};
