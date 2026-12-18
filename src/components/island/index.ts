import type { IslandCopyProps } from "./schema";

const defaultMessages = {
  en: { loading: "Loading…", failed: "Could not load this content." },
  fr: { loading: "Chargement…", failed: "Impossible de charger ce contenu." },
};

export const islandMessages = ({
  locale = "en",
  messages,
}: IslandCopyProps) => {
  const base = locale.split("-")[0] ?? "en";
  const defaults = base === "fr" ? defaultMessages.fr : defaultMessages.en;
  return { ...defaults, ...messages?.[base], ...messages?.[locale] };
};
