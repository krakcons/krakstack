import type { AnimatedListClassesOverrides } from "./schema";

export const animatedListClasses = {
  list: "relative grid gap-3",
  dragHandle:
    "text-muted-foreground focus-visible:ring-ring inline-flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md outline-none select-none focus-visible:ring-2 active:cursor-grabbing disabled:cursor-default disabled:opacity-50",
} as const;

export const resolveAnimatedListClasses = (
  overrides?: AnimatedListClassesOverrides,
) => ({
  ...animatedListClasses,
  ...overrides,
});
