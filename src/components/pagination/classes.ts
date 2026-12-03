import type { PaginationClassesOverrides } from "./schema";

export const paginationClasses = {
  root: "flex flex-col gap-3 px-2 sm:flex-row sm:items-center sm:justify-between",
  summary:
    "text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm",
  controls: "flex items-center gap-4 sm:justify-end",
  controlGroup: "flex items-center gap-2",
  navigation: "flex items-center gap-1",
  compactRoot: "gap-2 px-0 sm:flex-col sm:items-stretch",
  compactControls: "flex-wrap justify-between gap-2 sm:justify-between",
} as const;

export const resolvePaginationClasses = (
  overrides?: PaginationClassesOverrides,
) => ({
  ...paginationClasses,
  ...overrides,
});
