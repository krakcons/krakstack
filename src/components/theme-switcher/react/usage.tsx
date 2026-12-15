import {
  ThemeProvider,
  ThemeSwitcher,
  useTheme,
} from "@krak-stack/registry/theme-switcher/react";
import type { ReactNode } from "react";

const ThemeMenu = () => {
  const { theme, setTheme } = useTheme();
  return <ThemeSwitcher value={theme} onChange={setTheme} />;
};

export const ThemedApp = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>
    <ThemeMenu />
    {children}
  </ThemeProvider>
);
