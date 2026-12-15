import { LocaleSwitcher } from "@krak-stack/registry/locale-switcher/react";

export const LanguageMenu = ({
  locale,
  setLocale,
}: {
  locale: string;
  setLocale: (locale: string) => void;
}) => (
  <LocaleSwitcher
    locale={locale}
    locales={["en", "fr", "es"]}
    onLocaleChange={setLocale}
    messages={{
      en: { es: "Español" },
      es: { title: "Idioma", es: "Español" },
    }}
  />
);
