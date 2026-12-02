import type { Html } from "@effect/ui/html";
import type { Theme } from "@theme-ui/css";
import type { CSSProperties } from "react";

// Single source of truth for web and Native.
export const theme = {
  colors: {
    background: "#f9f9f9",
    foreground: "#202020",
    popover: "#fcfcfc",
    "popover-foreground": "#202020",
    primary: "#644a40",
    "primary-hover": "#644a40cc",
    "primary-foreground": "#ffffff",
    "muted-foreground": "#646464",
    accent: "#e8e8e8",
    destructive: "#e54d2e",
    "destructive-hover": "#e54d2e33",
    border: "#d8d8d8",
    input: "#d8d8d8",
    ring: "#644a40",
    card: "#fcfcfc",
    "card-foreground": "#202020",
    secondary: "#ffdfb5",
    "secondary-foreground": "#582d1d",
    muted: "#efefef",
    "muted-hover": "#efefef",
    "accent-foreground": "#202020",
    "destructive-foreground": "#ffffff",
    "chart-1": "#644a40",
    "chart-2": "#ffdfb5",
    "chart-3": "#e8e8e8",
    "chart-4": "#ffe6c4",
    "chart-5": "#66493e",
    sidebar: "#fbfbfb",
    "sidebar-foreground": "#252525",
    "sidebar-primary": "#343434",
    "sidebar-primary-foreground": "#fbfbfb",
    "sidebar-accent": "#f7f7f7",
    "sidebar-accent-foreground": "#343434",
    "sidebar-border": "#ebebeb",
    "sidebar-ring": "#b5b5b5",
    "shadow-color": "#000000",
    modes: {
      dark: {
        background: "#111111",
        foreground: "#eeeeee",
        popover: "#191919",
        "popover-foreground": "#eeeeee",
        primary: "#ffe0c2",
        "primary-hover": "#ffe0c2cc",
        "primary-foreground": "#081a1b",
        "muted-foreground": "#b4b4b4",
        accent: "#2a2a2a",
        border: "#ffffff1a",
        input: "#ffffff26",
        ring: "#ffe0c2",
        card: "#191919",
        "card-foreground": "#eeeeee",
        secondary: "#393028",
        "secondary-foreground": "#ffe0c2",
        muted: "#222222",
        "muted-hover": "#222222",
        "accent-foreground": "#eeeeee",
        "chart-1": "#ffe0c2",
        "chart-2": "#393028",
        "chart-3": "#2a2a2a",
        "chart-4": "#42382e",
        "chart-5": "#ffe0c1",
        sidebar: "#18181b",
        "sidebar-foreground": "#f4f4f5",
        "sidebar-primary": "#1d4ed8",
        "sidebar-primary-foreground": "#ffffff",
        "sidebar-accent": "#27272a",
        "sidebar-accent-foreground": "#f4f4f5",
        "sidebar-border": "#ffffff1a",
        "sidebar-ring": "#d4d4d8",
      },
    },
  },
  radii: { control: "0.5rem" },
  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
  },
  fontSizes: { small: "0.875rem", body: "1rem" },
} as const satisfies Theme;

export type ThemeAppearance = "light" | keyof typeof theme.colors.modes;

const { modes, ...baseColors } = theme.colors;
export type Color = keyof typeof baseColors;

const darkColors = { ...baseColors, ...modes.dark };

export const getTheme = (mode: ThemeAppearance = "light") => ({
  ...theme,
  colors: mode === "dark" ? darkColors : baseColors,
});

const cssRule = (
  selector: string,
  appearance: ThemeAppearance,
  tokens: Record<string, string>,
) =>
  `${selector}{color-scheme:${appearance};${Object.entries(tokens)
    .map(([name, value]) => `--${name}:${value};`)
    .join("")}}`;

export const themeCss =
  cssRule(":root", "light", { ...baseColors, radius: theme.radii.control }) +
  cssRule(".dark", "dark", modes.dark);

export type WebStyle = CSSProperties & {
  readonly [Key in keyof Html.Style]?: string;
};

export const themeColor = (name: Color) =>
  `var(--${name}, ${baseColors[name]})`;
