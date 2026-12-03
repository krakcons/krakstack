import type { ColorInputClassesOverrides } from "./schema";

export const colorInputClasses = {
  swatch:
    "border-foreground/20 focus-visible:ring-ring size-6 shrink-0 cursor-pointer appearance-none overflow-hidden rounded-md border bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-default disabled:opacity-50 [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0",
  swatchContainer: "flex shrink-0 items-center pe-2",
} as const;

export const resolveColorInputClasses = (
  overrides?: ColorInputClassesOverrides,
) => ({
  ...colorInputClasses,
  ...overrides,
});
