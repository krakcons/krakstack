import type { TimezoneInputClassesOverrides } from "./schema";

export const timezoneInputClasses = {
  label: "text-sm font-medium",
  error: "text-destructive text-sm",
  offset: "grid gap-1 rounded-lg border p-3 text-sm",
  actions: "justify-self-start",
} as const;

export const resolveTimezoneInputClasses = (
  overrides?: TimezoneInputClassesOverrides,
) => ({
  ...timezoneInputClasses,
  ...overrides,
});
