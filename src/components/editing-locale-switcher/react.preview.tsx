import { useState } from "react";
import { EditingLocaleSwitcher, editingLocales } from "./react";

export const Preview = () => {
  const [value, setValue] = useState<string>("en");
  return (
    <EditingLocaleSwitcher
      locales={editingLocales}
      value={value}
      onValueChange={setValue}
    />
  );
};
