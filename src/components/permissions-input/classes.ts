import type { PermissionsInputProps } from "./schema";

export const permissionsInputHeaderClass =
  "flex flex-wrap items-center justify-between gap-2";
export const permissionsInputActionsClass =
  "ml-auto flex flex-wrap justify-end gap-2";

export const permissionsInputClasses = (
  overrides: PermissionsInputProps["classes"],
) => ({
  groups: "overflow-hidden rounded-lg border",
  trigger:
    "hover:bg-muted/50 focus-visible:ring-ring flex w-full items-center justify-start gap-3 px-4 py-3 text-left text-sm font-medium outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-inset",
  options: "grid gap-3 border-t px-4 py-3 sm:grid-cols-2",
  ...overrides,
});
