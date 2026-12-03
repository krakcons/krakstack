import type { TimeInputClassesOverrides } from "./schema";

export const timeInputClasses = {
  root: "grid min-w-0 gap-2",
  choices:
    "relative flex h-56 min-w-0 flex-col gap-1 overflow-y-auto overscroll-contain p-1",
  label: "text-sm font-medium",
  input: "min-w-0 tabular-nums [&::-webkit-calendar-picker-indicator]:hidden",
  widePanel: "w-112",
  standardPanel: "w-96",
  narrowPanel: "w-72",
  hint: "text-muted-foreground text-xs",
  error: "text-destructive text-sm",
} as const;

export const resolveTimeInputClasses = (
  overrides?: TimeInputClassesOverrides,
) => ({
  ...timeInputClasses,
  ...overrides,
});
