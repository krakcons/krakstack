import type { EditingLocaleSwitcherClassesOverrides } from "./schema";

export const editingLocaleSwitcherClasses = {
  root: "w-full sm:w-fit",
} as const;

export const resolveEditingLocaleSwitcherClasses = (
  overrides?: EditingLocaleSwitcherClassesOverrides,
) => ({
  ...editingLocaleSwitcherClasses,
  ...overrides,
});
