import { useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { LocaleSwitcher, locales } from "./react";

export const Preview = () => {
  const [locale, setLocale] = useState<string>(getLocale());

  return (
    <div className="flex items-center gap-3">
      <LocaleSwitcher
        locale={locale}
        locales={locales}
        onLocaleChange={setLocale}
      />
      <output>{m.current_locale({ locale })}</output>
    </div>
  );
};
