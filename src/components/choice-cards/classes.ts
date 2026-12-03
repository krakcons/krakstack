import type { ChoiceCardsClassesOverrides } from "./schema";

export const choiceCardsClasses = {
  root: "min-w-0 space-y-3",
  label: "text-sm font-medium",
  description: "text-muted-foreground text-sm",
  grid: "grid gap-3 sm:grid-cols-2",
  radio: "accent-primary mt-0.5 size-4 shrink-0",
  optionDetails: "flex min-w-0 flex-col gap-1",
  error: "text-destructive text-sm",
} as const;

export const resolveChoiceCardsClasses = (
  overrides?: ChoiceCardsClassesOverrides,
) => ({
  ...choiceCardsClasses,
  ...overrides,
});
