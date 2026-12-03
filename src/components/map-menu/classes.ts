import type { MapMenuClassesOverrides } from "./schema";

export const mapMenuClasses = {
  resultTitle: "block text-sm font-medium wrap-anywhere",
  resultDescription: "text-muted-foreground mt-1 block text-xs wrap-anywhere",
  status: "text-muted-foreground p-3 text-sm",
  error: "text-destructive p-3 text-sm",
} as const;

export const resolveMapMenuClasses = (overrides?: MapMenuClassesOverrides) => ({
  ...mapMenuClasses,
  ...overrides,
});
