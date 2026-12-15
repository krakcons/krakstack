import type { Html } from "effect/ui/html";
import { LocaleSwitcher } from "@krak-stack/registry/locale-switcher/html";

export const languageMenu = <Msg>(
  h: Html.H<Msg>,
  locale: string,
  changeLocale: (locale: string) => Msg,
) =>
  LocaleSwitcher(h, {
    props: {
      locale,
      locales: ["en", "fr", "es"],
      messages: {
        en: { es: "Español" },
        es: { title: "Idioma", es: "Español" },
      },
    },
    onEmit: { LocaleChanged: ({ locale }) => changeLocale(locale) },
  });
