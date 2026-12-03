import type { VirtualizedComboboxClassesOverrides } from "./schema";

export const virtualizedComboboxClasses = {
  itemLabel: "min-w-0 truncate",
} as const;

export const resolveVirtualizedComboboxClasses = (
  overrides?: VirtualizedComboboxClassesOverrides,
) => ({
  ...virtualizedComboboxClasses,
  ...overrides,
});
