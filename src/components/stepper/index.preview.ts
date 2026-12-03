import { m } from "@/paraglide/messages";
import type { StepperStep } from "./schema";

export const compactSteps = () =>
  [
    { id: "connect", label: m.stepper_preview_connect() },
    { id: "configure", label: m.stepper_preview_configure() },
    { id: "verify", label: m.stepper_preview_verify() },
  ] satisfies StepperStep[];
export const formSteps = () =>
  [
    { id: "details", label: m.stepper_example_details() },
    { id: "review", label: m.stepper_example_review() },
    { id: "done", label: m.stepper_example_done() },
  ] satisfies StepperStep[];
export const verticalSteps = () =>
  [
    {
      id: "connect",
      label: m.stepper_preview_connect(),
      description: m.stepper_example_connected(),
      state: "completed",
    },
    {
      id: "configure",
      label: m.stepper_preview_configure(),
      description: m.stepper_example_attention(),
      state: "error",
    },
    {
      id: "verify",
      label: m.stepper_preview_verify(),
      description: m.stepper_example_waiting(),
    },
  ] satisfies StepperStep[];
