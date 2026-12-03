import type { DangerConfirmationClassesOverrides } from "./schema";

export const dangerConfirmationClasses = {
  confirmationField: "grid gap-2",
} as const;

export const resolveDangerConfirmationClasses = (
  overrides?: DangerConfirmationClassesOverrides,
) => ({
  ...dangerConfirmationClasses,
  ...overrides,
});
