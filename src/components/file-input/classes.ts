import type { FileInputClassesOverrides } from "./schema";

export const fileInputClasses = {
  root: "grid min-w-0 gap-3",
} as const;

export const resolveFileInputClasses = (
  overrides?: FileInputClassesOverrides,
) => ({
  ...fileInputClasses,
  ...overrides,
});
