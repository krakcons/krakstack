import type { StepperClassesOverrides } from "./schema";

export const stepperClasses = {
  steps: "flex gap-2",
  stepTitle: "min-w-0 break-words",
  stepTrigger:
    "text-muted-foreground flex min-h-11 w-full min-w-0 items-center rounded-md text-sm",
  responsiveStepTrigger:
    "flex-col gap-2 text-center sm:flex-row sm:gap-3 sm:text-left",
  verticalStepTrigger: "gap-3 text-left",
  transitionContent: "flow-root min-w-0",
  transitionRoot: "relative min-w-0",
  transitionOverlay: "pointer-events-none absolute inset-0 overflow-hidden",
  underlineSteps: "flex-wrap gap-x-6 gap-y-1",
  labelledStepPadding: "px-2 py-2",
  responsiveStepAlignment: "justify-center lg:justify-start",
  currentStep: "text-foreground font-medium",
  selectableStep:
    "focus-visible:ring-ring hover:bg-muted/50 focus-visible:ring-2 focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
  labelledCompletedIndicator: "border-primary/30 bg-primary/10 text-primary",
  labelledActiveIndicator: "border-primary bg-primary text-primary-foreground",
  labelledErrorIndicator: "border-destructive text-destructive",
  responsiveStepLabel: "sr-only lg:not-sr-only",
} as const;

export const resolveStepperClasses = (overrides?: StepperClassesOverrides) => ({
  ...stepperClasses,
  ...overrides,
});
