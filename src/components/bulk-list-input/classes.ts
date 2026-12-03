import type { BulkListInputClassesOverrides } from "./schema";

export const bulkListInputClasses = {
  root: "flex min-w-0 flex-col gap-3",
} as const;

export const resolveBulkListInputClasses = (
  overrides?: BulkListInputClassesOverrides,
) => ({
  ...bulkListInputClasses,
  ...overrides,
});
