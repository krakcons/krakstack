import { useState } from "react";
import { getLocale } from "@/paraglide/runtime";
import { EditingLocaleSwitcher, editingLocales } from "./react";

export const Preview = () => {
  const [value, setValue] = useState<string>("en");
  return (
    <EditingLocaleSwitcher
      locale={getLocale()}
      locales={editingLocales}
      value={value}
      onValueChange={setValue}
    />
  );
};
