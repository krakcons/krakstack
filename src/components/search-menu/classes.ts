import type { SearchMenuClassesOverrides } from "./schema";

export const searchMenuDialogPadding = "px-0 pt-0 pb-2";
export const searchMenuShortcutClass =
  "bg-muted text-muted-foreground pointer-events-none hidden h-5 shrink-0 items-center justify-center rounded border px-1.5 font-mono text-[11px] font-medium leading-none sm:inline-flex";

export const searchMenuClasses = {
  resultTitle: "truncate font-medium",
  resultDescription: "text-muted-foreground truncate text-xs",
} as const;

export const resolveSearchMenuClasses = (
  overrides?: SearchMenuClassesOverrides,
) => ({
  ...searchMenuClasses,
  ...overrides,
});
