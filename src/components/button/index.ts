import type { Html } from "@effect/ui/html";
import { theme, type WebStyle } from "../../lib/theme";

export const defaultButtonStyles = {
  display: "inline-flex",
  flexShrink: "0",
  alignItems: "center",
  justifyContent: "center",
  gap: theme.space.sm,
  borderRadius: theme.radii.control,
  border: "1px solid var(--krak-button-border, transparent)",
  fontSize: theme.fontSizes.small,
  lineHeight: "1.25rem",
  fontWeight: "500",
  fontFamily: "inherit",
  backgroundColor:
    "var(--krak-button-active-bg, var(--krak-button-bg, transparent))",
  color: "var(--krak-button-color, inherit)",
  cursor: "pointer",
  boxSizing: "border-box",
  "--krak-button-accent": theme.colors.accent,
  "--krak-button-focus": theme.colors.focus,
} as const satisfies Html.Style;

const variants = {
  primary: {
    "--krak-button-bg": theme.colors.primary,
    "--krak-button-color": theme.colors.onPrimary,
    "--krak-button-hover": `color-mix(in srgb, ${theme.colors.primary} 90%, transparent)`,
  },
  outline: { "--krak-button-border": theme.colors.input },
  ghost: {},
} satisfies Record<string, Html.Style>;

const sizes = {
  default: { height: "2.25rem", padding: `0 ${theme.space.md}` },
  sm: { height: "2rem", padding: "0 0.625rem" },
  "icon-sm": { width: "2rem", height: "2rem", padding: "0" },
} as const satisfies Record<string, Html.Style>;

export type ButtonProps = {
  variant?: keyof typeof variants | undefined;
  size?: keyof typeof sizes | undefined;
  style?: WebStyle | undefined;
};

export const buttonStyle = ({
  variant = "primary",
  size = "default",
  style,
}: ButtonProps = {}): WebStyle => ({
  ...defaultButtonStyles,
  ...variants[variant],
  ...sizes[size],
  ...style,
});
