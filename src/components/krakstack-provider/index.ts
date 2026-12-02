export type KrakstackLocaleConfig = {
  readonly locale: string;
  readonly locales?: readonly string[] | undefined;
};

export const defaultKrakstackLocale = "en";

export const resolveKrakstackLocaleConfig = ({
  locale,
  locales = [locale],
}: KrakstackLocaleConfig) => ({ locale, locales });
