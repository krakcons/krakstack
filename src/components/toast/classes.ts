import type { ToastClassesOverrides } from "./schema";

export const toastClasses = {
  pendingIcon: "motion-safe:animate-spin",
} as const;

export const resolveToastClasses = (overrides?: ToastClassesOverrides) => ({
  ...toastClasses,
  ...overrides,
});
