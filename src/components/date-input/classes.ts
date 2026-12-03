import type { DateInputClassesOverrides } from "./schema";

export const dateInputClasses = {
  actions:
    "size-6 bg-clip-padding hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent",
  root: "grid min-w-0 gap-2",
  label: "text-sm font-medium",
  dateText: "min-w-0 flex-1 tabular-nums",
  hint: "text-muted-foreground text-xs",
  error: "text-destructive text-sm",
} as const;

export const resolveDateInputClasses = (
  overrides?: DateInputClassesOverrides,
) => ({
  ...dateInputClasses,
  ...overrides,
});
