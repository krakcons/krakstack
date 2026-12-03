import type { AppSwitcherClassesOverrides } from "./schema";

export const appSwitcherClasses = {
  empty: "text-muted-foreground px-2 py-3 text-sm",
  appIcon: "flex size-9 shrink-0 items-center justify-center rounded-md border",
  appDetails: "flex min-w-0 flex-1 flex-col gap-1",
  appName: "truncate font-medium",
  appDescription: "text-muted-foreground text-xs",
} as const;

export const resolveAppSwitcherClasses = (
  overrides?: AppSwitcherClassesOverrides,
) => ({
  ...appSwitcherClasses,
  ...overrides,
});
