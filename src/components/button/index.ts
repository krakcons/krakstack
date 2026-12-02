import type { Color, WebStyle } from "@/lib/theme";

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

export type ButtonProps = {
  variant?: ButtonVariant | undefined;
  size?: "default" | "sm" | "icon-sm" | undefined;
  className?: string | undefined;
  style?: WebStyle | undefined;
};
