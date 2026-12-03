import { Schema } from "effect";

const text = Schema.optional(Schema.String);
export const StepperStepSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  description: text,
  state: Schema.optional(Schema.Literals(["upcoming", "completed", "error"])),
  disabled: Schema.optional(Schema.Boolean),
  disabledReason: text,
}).annotate({ identifier: "StepperStep" });
export type StepperStep = typeof StepperStepSchema.Type;
const Labels = Schema.Struct({ label: text, completed: text, error: text });
export type StepperLabels = typeof Labels.Type;
export const StepperPropsSchema = Schema.Struct({
  steps: Schema.Array(StepperStepSchema),
  currentStep: Schema.String,
  variant: Schema.optional(
    Schema.Literals(["labelled", "segmented", "underline"]),
  ),
  orientation: Schema.optional(
    Schema.Literals(["horizontal", "vertical", "responsive"]),
  ),
  locale: text,
  className: text,
  "aria-label": text,
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(Labels)),
  ),
}).annotate({ identifier: "StepperProps" });
export type StepperProps = typeof StepperPropsSchema.Type;

export const StepperContentPropsSchema = Schema.Struct({
  step: Schema.String,
  direction: Schema.optional(Schema.Literals(["forward", "backward", "none"])),
  animate: Schema.optional(Schema.Boolean),
  focusTarget: text,
  className: text,
}).annotate({ identifier: "StepperContentProps" });
export type StepperContentProps = typeof StepperContentPropsSchema.Type;
