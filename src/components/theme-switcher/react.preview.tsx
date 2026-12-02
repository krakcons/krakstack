import { useState } from "react";
import { ThemeSwitcher, type Theme } from "./react";

export const Preview = () => {
  const [theme, setTheme] = useState<Theme>("system");
  return <ThemeSwitcher value={theme} onChange={setTheme} />;
};
