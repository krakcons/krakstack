import type { FileInputClassesOverrides } from "./schema";

export const fileInputClasses = {
  root: "grid min-w-0 grid-cols-1 gap-3",
  files: "",
} as const;

export const resolveFileInputClasses = (
  overrides?: FileInputClassesOverrides,
) => ({
  ...fileInputClasses,
  ...overrides,
});
