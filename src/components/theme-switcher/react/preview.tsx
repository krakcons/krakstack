import { useState } from "react";
import { getLocale } from "@/paraglide/runtime";
import { ThemeSwitcher, type Theme } from "./.";

export const Preview = () => {
  const [theme, setTheme] = useState<Theme>("system");
  return (
    <ThemeSwitcher value={theme} locale={getLocale()} onChange={setTheme} />
  );
};
