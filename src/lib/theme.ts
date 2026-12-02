import type { Html } from "@effect/ui/html";
import type { Theme } from "@theme-ui/css";
import type { CSSProperties } from "react";

export type WebStyle = CSSProperties & {
  readonly [Key in keyof Html.Style]?: string;
};

export const theme = {
  colors: {
    primary: "var(--primary, ButtonFace)",
    onPrimary: "var(--primary-foreground, ButtonText)",
    accent: "var(--accent, ButtonFace)",
    surface: "var(--popover, Canvas)",
    onSurface: "var(--popover-foreground, CanvasText)",
    text: "var(--foreground, CanvasText)",
    muted: "var(--muted-foreground, GrayText)",
    border: "var(--border, GrayText)",
    input: "var(--input, GrayText)",
    danger: "var(--destructive, FireBrick)",
    focus: "var(--ring, Highlight)",
    backdrop: "rgb(0 0 0 / 45%)",
  },
  radii: { control: "var(--radius, 0.5rem)" },
  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
  },
  fontSizes: { small: "0.875rem", body: "1rem" },
} as const satisfies Theme;
