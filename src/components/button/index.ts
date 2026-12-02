import type { Html } from "@effect/ui/html";
import { theme, themeColor, type Color, type WebStyle } from "@/lib/theme";

const baseStyles = {
  display: "inline-flex",
  flexShrink: "0",
  alignItems: "center",
  justifyContent: "center",
  gap: theme.space.sm,
  borderRadius: theme.radii.control,
  border: "1px solid transparent",
  fontSize: theme.fontSizes.small,
  lineHeight: "1.25rem",
  fontWeight: "500",
  fontFamily: "inherit",
  color: themeColor("foreground"),
  outlineColor: themeColor("ring"),
  cursor: "pointer",
  boxSizing: "border-box",
} as const satisfies Html.Style;

type ButtonVariant = "primary" | "outline" | "ghost" | "destructive";

export const buttonVariantTokens: Record<
  ButtonVariant,
  {
    color: Color;
    background?: Color;
    backgroundOpacity?: number;
    interactionBackground: Color;
    border?: Color;
    focus?: Color;
  }
> = {
  primary: {
    color: "primary-foreground",
    background: "primary",
    interactionBackground: "primary-hover",
  },
  outline: {
    color: "foreground",
    border: "input",
    interactionBackground: "muted-hover",
  },
  ghost: { color: "foreground", interactionBackground: "muted-hover" },
  destructive: {
    color: "destructive",
    background: "destructive",
    backgroundOpacity: 10,
    interactionBackground: "destructive-hover",
    focus: "destructive",
  },
};

const sizes = {
  default: { height: "2.25rem", padding: `0 ${theme.space.md}` },
  sm: { height: "2rem", padding: "0 0.625rem" },
  "icon-sm": { width: "2rem", height: "2rem", padding: "0" },
} as const satisfies Record<string, Html.Style>;

export type ButtonProps = {
  variant?: ButtonVariant | undefined;
  size?: keyof typeof sizes | undefined;
  style?: WebStyle | undefined;
};

export const webButtonStyles = ({
  variant = "primary",
  size = "default",
  style,
}: ButtonProps = {}): WebStyle => {
  const { color, border, focus } = buttonVariantTokens[variant];

  return {
    ...baseStyles,
    color: themeColor(color),
    ...(border && { borderColor: themeColor(border) }),
    ...(focus && { outlineColor: themeColor(focus) }),
    ...sizes[size],
    ...style,
  };
};
