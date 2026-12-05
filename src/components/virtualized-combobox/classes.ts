import type { VirtualizedComboboxClassesOverrides } from "./schema";

export const virtualizedComboboxClasses = {
  itemLabel: "min-w-0 truncate",
  groupLabel: "text-muted-foreground px-2 pt-3 pb-1 text-start text-xs",
  itemContent: "flex min-w-0 flex-1 items-center gap-2 text-start",
  itemMedia:
    "bg-muted grid size-8 shrink-0 place-items-center overflow-hidden rounded-md [&_svg]:size-4",
  itemImage: "size-full object-cover",
  itemDescription: "text-muted-foreground block truncate text-xs",
} as const;

export const virtualizedComboboxGroupHeight = 36;
// Leave 10 px above and below the 32 px media in a detailed option.
export const virtualizedComboboxDetailHeight = 52;

export const resolveVirtualizedComboboxClasses = (
  overrides?: VirtualizedComboboxClassesOverrides,
) => ({
  ...virtualizedComboboxClasses,
  ...overrides,
});
