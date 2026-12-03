import type { AsyncActionButtonClassesOverrides } from "./schema";

export const asyncActionButtonClasses = {
  root: "inline-flex min-w-0 flex-col items-start gap-2",
  pendingIcon: "motion-safe:animate-spin",
  error: "text-destructive text-sm",
} as const;

export const resolveAsyncActionButtonClasses = (
  overrides?: AsyncActionButtonClassesOverrides,
) => ({
  ...asyncActionButtonClasses,
  ...overrides,
});
