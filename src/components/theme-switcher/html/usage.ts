import type { Html } from "effect/ui/html";
import {
  ThemeSwitcher,
  type Theme,
} from "@krak-stack/registry/theme-switcher/html";

// The host owns persistence and applies the theme to the document.
export const themeMenu = <Msg>(
  h: Html.H<Msg>,
  value: Theme,
  changeTheme: (value: Theme) => Msg,
) =>
  ThemeSwitcher(h, {
    props: { value },
    onEmit: { ThemeChanged: ({ value }) => changeTheme(value) },
  });
