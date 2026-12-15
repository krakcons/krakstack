import type { DocsLocale } from "@/services/docs/schema";
import english from "./preview.en.md?compiled-markdown";
import french from "./preview.fr.md?compiled-markdown";

export const markdownPreviewProps = (locale: typeof DocsLocale.Type) => {
  const compiled = locale === "fr" ? french : english;
  return { ...compiled, locale };
};
