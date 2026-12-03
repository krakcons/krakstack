import type { CronInputClassesOverrides } from "./schema";

export const cronInputClasses = {
  root: "grid min-w-0 gap-2",
  label: "text-sm font-medium",
  expression: "font-mono tracking-wide",
  hint: "text-muted-foreground text-xs",
  summary: "text-muted-foreground min-w-0 text-xs",
  examplesToggle: "cursor-pointer rounded-sm outline-offset-4",
  examplesHeading: "text-foreground font-medium",
  examples: "mt-2 break-all",
  exampleList: "mt-1 grid gap-1",
  error: "text-destructive text-sm",
} as const;

export const resolveCronInputClasses = (
  overrides?: CronInputClassesOverrides,
) => ({
  ...cronInputClasses,
  ...overrides,
});
