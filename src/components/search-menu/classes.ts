import type { SearchMenuClassesOverrides } from "./schema";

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
