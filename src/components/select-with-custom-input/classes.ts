import type { SelectWithCustomInputClassesOverrides } from "./schema";

export const selectWithCustomInputClasses = {
  root: "grid min-w-0 gap-2",
  label: "text-sm font-medium",
  select: "w-full min-w-0",
  customField: "grid gap-2",
  hint: "text-muted-foreground text-xs",
  error: "text-destructive text-sm",
} as const;

export const resolveSelectWithCustomInputClasses = (
  overrides?: SelectWithCustomInputClassesOverrides,
) => ({
  ...selectWithCustomInputClasses,
  ...overrides,
});
