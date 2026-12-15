import { localize } from "@/lib/localization";

export const title = localize(
  { locale: "fr-CA", fallbackLocale: "en" },
  {
    name: "Settings",
    translations: [
      { locale: "en", name: "Settings" },
      { locale: "fr", name: "Paramètres" },
    ],
  },
).name;
