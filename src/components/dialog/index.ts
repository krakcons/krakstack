import type { Html } from "@effect/ui/html";
import { theme, themeColor, type WebStyle } from "@/lib/theme";

export const defaultDialogStyles = {
  backdrop: {
    position: "fixed",
    inset: "0",
    zIndex: "50",
    backgroundColor: "rgb(0 0 0 / 45%)",
  },
  viewport: {
    position: "fixed",
    inset: "0",
    zIndex: "50",
    display: "grid",
    placeItems: "center",
    padding: theme.space.lg,
    pointerEvents: "none",
  },
  popup: {
    position: "fixed",
    top: "50%",
    left: "50%",
    translate: "-50% -50%",
    display: "grid",
    gap: theme.space.lg,
    padding: theme.space.xl,
    width: "calc(100% - 2rem)",
    maxWidth: "32rem",
    maxHeight: "calc(100dvh - 2rem)",
    overflow: "auto",
    boxSizing: "border-box",
    pointerEvents: "auto",
    borderRadius: theme.radii.control,
    backgroundColor: themeColor("popover"),
    color: themeColor("popover-foreground"),
    boxShadow: `0 0 0 1px color-mix(in srgb, ${themeColor("foreground")} 10%, transparent), 0 10px 15px -3px rgb(0 0 0 / 10%)`,
  },
  header: { display: "grid", gap: "0.375rem", paddingInlineEnd: "2rem" },
  title: {
    display: "flex",
    alignItems: "center",
    gap: theme.space.sm,
    fontSize: theme.fontSizes.body,
    lineHeight: "1.5",
    fontWeight: "600",
    margin: "0",
  },
  description: {
    fontSize: theme.fontSizes.small,
    lineHeight: "1.5",
    color: themeColor("muted-foreground"),
    margin: "0",
  },
} as const satisfies Record<string, Html.Style>;

export const dialogCloseStyle = {
  position: "absolute",
  top: "1rem",
  insetInlineEnd: "1rem",
} as const satisfies Html.Style;

export type DialogProps = {
  open: boolean;
  closeLabel: string;
  dismissDisabled?: boolean | undefined;
  style?: WebStyle | undefined;
};

export const dialogCloseIcon = "m18 6-12 12M6 6l12 12";
