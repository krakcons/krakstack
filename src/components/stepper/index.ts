import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  StepperPropsSchema,
  StepperStepSchema,
  type StepperLabels,
  type StepperStep,
} from "./schema";

export type StepperMessages = Required<StepperLabels> & {
  progress: (current: number, total: number) => string;
};
export type StepperMessageTranslations = Partial<
  Record<string, Partial<StepperMessages>>
>;

const defaults = {
  en: {
    label: "Progress",
    progress: (current: number, total: number) => `Step ${current} of ${total}`,
    completed: "Completed",
    error: "Needs attention",
  },
  fr: {
    label: "Progression",
    progress: (current: number, total: number) =>
      `Étape ${current} sur ${total}`,
    completed: "Terminée",
    error: "À vérifier",
  },
};
export const stepperMessages = (
  locale = "en",
  messages?: StepperMessageTranslations,
) => {
  const base = locale.split("-")[0] ?? locale;
  return {
    ...(base === "fr" ? defaults.fr : defaults.en),
    ...messages?.[base],
    ...messages?.[locale],
  };
};
export const canSelectStep = (step: StepperStep, current: string) =>
  !step.disabled && step.id !== current;

export const StepperMessage = UiSchema.TaggedEnum({
  Select: { id: Schema.String },
}).annotate({ identifier: "StepperMessage" });
const Events = UiSchema.TaggedEnum({
  StepSelected: { step: StepperStepSchema },
}).annotate({ identifier: "StepperEvents" });
export const stepperOptions = {
  name: "Stepper",
  props: StepperPropsSchema,
  model: Schema.Null,
  message: StepperMessage,
  events: Events,
  restore: false,
} as const;
type Message = typeof StepperMessage.Type;
type Event = typeof Events.Type;
type Props = typeof StepperPropsSchema.Type;
const update: (
  context: Component.Update<null, Message, Event, Props>,
  message: Message,
) => null | Component.Step<null, Message, Event> = Component.define(
  stepperOptions,
).update({
  Select: ($, { id }) => {
    const step = $.props.steps.find((step) => step.id === id);
    return step && canSelectStep(step, $.props.currentStep)
      ? $.set(null).emit(Events.StepSelected({ step }))
      : null;
  },
});

export const stepperBehaviours = {
  init: () => null,
  update,
};
