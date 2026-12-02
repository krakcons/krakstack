import type { KrakstackLocaleConfig } from "./schema";

export type { KrakstackLocaleConfig } from "./schema";

export const defaultKrakstackLocale = "en";

export const resolveKrakstackLocaleConfig = ({
  locale,
  locales = [locale],
}: KrakstackLocaleConfig) => ({ locale, locales });
