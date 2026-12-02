import type { LoadingMessageTranslations } from "./schema";

export type { LoadingMessageTranslations, LoadingVariant } from "./schema";
export type LoadingMessages = { loading: string };

const labels = {
  en: "Loading...",
  fr: "Chargement...",
};

export const loadingLabel = (
  locale: string,
  messages?: LoadingMessageTranslations,
) =>
  messages?.[locale]?.loading ??
  messages?.[locale.split("-")[0] ?? locale]?.loading ??
  (locale.startsWith("fr") ? labels.fr : labels.en);
