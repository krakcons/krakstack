import type { ErrorComponentClassesOverrides } from "./schema";

export const errorComponentClasses = {
  actions: "flex flex-wrap justify-center gap-2",
} as const;

export const resolveErrorComponentClasses = (
  overrides?: ErrorComponentClassesOverrides,
) => ({
  ...errorComponentClasses,
  ...overrides,
});
