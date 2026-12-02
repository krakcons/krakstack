import { EditingLocaleSwitcher } from "@krak-stack/registry/editing-locale-switcher/react";
import { useState } from "react";

export const EditingLanguage = ({ uiLocale }: { uiLocale: string }) => {
  const [value, setValue] = useState("en");

  return (
    <EditingLocaleSwitcher
      locale={uiLocale}
      value={value}
      onValueChange={setValue}
    />
  );
};
