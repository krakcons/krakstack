import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Stepper } from "@krak-stack/registry/stepper/html";

const steps = [
  { id: "connect", label: "Connect" },
  { id: "configure", label: "Configure" },
  { id: "verify", label: "Verify" },
];
const Message = UiSchema.TaggedEnum({ Selected: { id: Schema.String } });
export const SetupSteps = Html.component({
  name: "SetupSteps",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "connect",
  update: { Selected: (_, { id }) => id },
  view: (h, currentStep) =>
    Stepper(h, {
      props: {
        steps,
        currentStep,
        variant: "underline",
        selectable: true,
        "aria-label": "Project setup",
      },
      onEmit: { StepSelected: ({ step }) => Message.Selected({ id: step.id }) },
    }),
});
