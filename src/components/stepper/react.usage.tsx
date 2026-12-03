import { Stepper, type StepperStep } from "@krak-stack/registry/stepper/react";
import { useState } from "react";

const steps: StepperStep[] = [
  { id: "connect", label: "Connect" },
  { id: "configure", label: "Configure" },
  { id: "verify", label: "Verify" },
];

export const SetupSteps = () => {
  const [currentStep, setCurrentStep] = useState("connect");
  return (
    <Stepper
      steps={steps}
      currentStep={currentStep}
      onStepSelect={(step) => setCurrentStep(step.id)}
      variant="underline"
      aria-label="Project setup"
    />
  );
};
