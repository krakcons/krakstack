import { Effect, Schema, Stream } from "effect";
import { Component, Mount, View } from "effect/ui";
import { Html } from "effect/ui/html";
import { CircleAlert } from "lucide";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Check, createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveStepperClasses } from "./classes";
import {
  StepperMessage as Message,
  stepperBehaviours,
  stepperMessages,
  stepperOptions,
} from "./index";
import {
  StepperContentPropsSchema,
  StepperPropsSchema,
  StepperStepSchema,
} from "./schema";

export type { StepperContentProps } from "./schema";
const ErrorIcon = createLucideIcon(CircleAlert);
const IconNode = Schema.mutable(
  Schema.Array(
    Schema.mutable(
      Schema.Tuple([
        Schema.String,
        Schema.Record(
          Schema.String,
          Schema.UndefinedOr(Schema.Union([Schema.String, Schema.Number])),
        ),
      ]),
    ),
  ),
);
const Step = StepperStepSchema.mapFields((fields) => ({
  ...fields,
  icon: Schema.optional(IconNode),
}));
const props = StepperPropsSchema.mapFields((fields) => ({
  ...fields,
  steps: Schema.Array(Step),
  selectable: Schema.optional(Schema.Boolean),
}));
export type StepperStep = typeof Step.Type;
export type StepperProps = typeof props.Type;
export const Stepper = Html.component({
  ...stepperOptions,
  props,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...stepperBehaviours,
  view: (h) => {
    const stepperClasses = resolveStepperClasses(h.props.classes);
    const {
      steps,
      currentStep,
      variant = "labelled",
      orientation = "horizontal",
      selectable,
      messages,
      locale,
      className,
    } = h.props;
    const copy = stepperMessages(
      locale ?? h.reads.localeConfig?.locale,
      messages,
    );
    const currentIndex = steps.findIndex((step) => step.id === currentStep);
    if (currentIndex < 0) return View.text("");
    return h.nav
      .attrs({
        "aria-label": h.props["aria-label"] ?? copy.label,
        "data-slot": "stepper",
        "data-variant": variant,
        "data-orientation": orientation,
      })
      .class(cn("min-w-0", className))
      .children(
        h.p
          .attrs({ "aria-live": "polite", "aria-atomic": "true" })
          .class("sr-only")
          .children(copy.progress(currentIndex + 1, steps.length)),
        h.ol
          .attr("data-slot", "stepper-list")
          .class(
            cn(
              stepperClasses.steps,
              variant === "underline" && stepperClasses.underlineSteps,
              variant === "underline" &&
                orientation === "horizontal" &&
                "justify-center",
              orientation === "vertical" && "flex-col",
              orientation === "responsive" && "lg:flex-col",
            ),
          )
          .children(
            ...steps.map((step, index) => {
              const active = step.id === currentStep;
              const state = step.state ?? "upcoming";
              const trigger = selectable
                ? h.button
                    .attrs({
                      type: "button",
                      "aria-disabled": step.disabled ? "true" : undefined,
                      title: step.disabledReason ?? step.label,
                    })
                    .on("click", Message.Select({ id: step.id }))
                : h.div;
              return h.li
                .key(step.id)
                .attrs({ "data-slot": "stepper-item", "data-state": state })
                .class(cn("min-w-0", variant !== "underline" && "flex-1"))
                .children(
                  trigger
                    .attrs({
                      "data-slot": "stepper-trigger",
                      "aria-current": active ? "step" : undefined,
                    })
                    .class(
                      cn(
                        stepperClasses.stepTrigger,
                        variant === "labelled" && orientation === "horizontal"
                          ? stepperClasses.responsiveStepTrigger
                          : stepperClasses.verticalStepTrigger,
                        variant === "labelled" &&
                          stepperClasses.labelledStepPadding,
                        orientation === "responsive" &&
                          stepperClasses.responsiveStepAlignment,
                        variant === "underline" &&
                          "w-auto justify-start rounded-none border-b-2 border-transparent py-3 text-left",
                        variant === "underline" &&
                          active &&
                          "border-foreground",
                        active && stepperClasses.currentStep,
                        state === "error" && "text-destructive",
                        selectable && stepperClasses.selectableStep,
                      ),
                    )
                    .children(
                      variant !== "underline" &&
                        h.span
                          .attrs({
                            "data-slot": "stepper-indicator",
                            "aria-hidden": "true",
                          })
                          .class(
                            cn(
                              variant === "segmented"
                                ? "bg-muted block h-1.5 w-full rounded-full"
                                : "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                              state === "completed" &&
                                (variant === "segmented"
                                  ? "bg-primary/50"
                                  : stepperClasses.labelledCompletedIndicator),
                              active &&
                                (variant === "segmented"
                                  ? "bg-primary"
                                  : stepperClasses.labelledActiveIndicator),
                              state === "error" &&
                                (variant === "segmented"
                                  ? "bg-destructive"
                                  : stepperClasses.labelledErrorIndicator),
                            ),
                          )
                          .children(
                            variant === "labelled" &&
                              (state === "error"
                                ? ErrorIcon(h, { size: 16 })
                                : state === "completed" && !active
                                  ? Check(h, { size: 16 })
                                  : step.icon
                                    ? createLucideIcon(step.icon)(h, {
                                        size: 16,
                                      })
                                    : String(index + 1)),
                          ),
                      h.span
                        .class(
                          cn(
                            stepperClasses.stepTitle,
                            variant === "segmented" && "sr-only",
                            variant === "labelled" &&
                              orientation === "responsive" &&
                              stepperClasses.responsiveStepLabel,
                          ),
                        )
                        .children(
                          h.span
                            .attr("data-slot", "stepper-label")
                            .class("block")
                            .children(step.label),
                          step.description &&
                            h.span
                              .attr("data-slot", "stepper-description")
                              .class("text-muted-foreground block text-xs")
                              .children(step.description),
                          state !== "upcoming" &&
                            h.span
                              .class("sr-only")
                              .children(` — ${copy[state]}`),
                          step.disabledReason &&
                            h.span
                              .class("text-muted-foreground block text-xs")
                              .children(step.disabledReason),
                        ),
                    ),
                );
            }),
          ),
      );
  },
});

const AnimateStep = Mount.make(
  "StepperContent/Animate",
  { args: StepperContentPropsSchema.fields },
  (wrapper: HTMLDivElement, initial, changes) => {
    const panel = wrapper.querySelector<HTMLElement>(
      "[data-slot=stepper-panel]",
    );
    const exit = wrapper.querySelector<HTMLElement>("[data-slot=stepper-exit]");
    if (!panel || !exit) return Effect.succeed(Component.noop);
    let previousStep = initial.step;
    let animation: Animation | undefined;
    let exitAnimation: Animation | undefined;
    let snapshot: HTMLElement | undefined;
    const remember = () => {
      if (
        wrapper.dataset.step !== previousStep ||
        !wrapper.hasAttribute("data-animate")
      )
        return;
      const copy = panel.cloneNode(true);
      if (copy instanceof HTMLElement) snapshot = copy;
    };
    const clear = () => {
      animation?.cancel();
      exitAnimation?.cancel();
      exit.replaceChildren();
    };
    return Effect.gen(function* () {
      // Cache the drawn panel while it is still current; the host patches its
      // DOM before publishing new mount arguments.
      const observer = new MutationObserver(remember);
      observer.observe(panel, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
      });
      panel.addEventListener("input", remember);
      panel.addEventListener("change", remember);
      remember();
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
          observer.disconnect();
          panel.removeEventListener("input", remember);
          panel.removeEventListener("change", remember);
          clear();
        }),
      );
      yield* Stream.runForEach(changes, (next) =>
        Effect.sync(() => {
          if (previousStep === next.step) {
            remember();
            return;
          }
          previousStep = next.step;
          const outgoing = snapshot;
          snapshot = undefined;
          clear();
          if (next.focusTarget)
            panel
              .querySelector<HTMLElement>(next.focusTarget)
              ?.focus({ preventScroll: true });
          if (
            next.animate &&
            next.direction &&
            next.direction !== "none" &&
            panel.animate &&
            !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches
          ) {
            const options = {
              duration: 500,
              easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            };
            const forward = next.direction === "forward";
            animation = panel.animate(
              [
                { transform: `translateX(${forward ? "100%" : "-100%"})` },
                { transform: "translateX(0)" },
              ],
              options,
            );
            if (outgoing) {
              outgoing.dataset.slot = "stepper-exiting-panel";
              for (const node of outgoing.querySelectorAll("[id], [name]")) {
                node.removeAttribute("id");
                node.removeAttribute("name");
              }
              for (const control of outgoing.querySelectorAll(
                "button, input, select, textarea",
              ))
                control.setAttribute("disabled", "");
              exit.replaceChildren(outgoing);
              exitAnimation = panel.animate.call(
                outgoing,
                [
                  { transform: "translateX(0)" },
                  { transform: `translateX(${forward ? "-100%" : "100%"})` },
                ],
                { ...options, fill: "forwards" },
              );
              exitAnimation.onfinish = () => exit.replaceChildren();
            }
          }
          remember();
        }),
      );
      return Component.noop;
    }).pipe(Effect.scoped);
  },
);
export const StepperContent = Html.component({
  name: "StepperContent",
  props: StepperContentPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  slots: ["content"],
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const stepperClasses = resolveStepperClasses(h.props.classes);
    return h.div
      .attrs({
        "data-slot": "stepper-content",
        "data-step": h.props.step,
        "data-animate": h.props.animate ? "" : undefined,
      })
      .class(
        cn(
          stepperClasses.transitionRoot,
          h.props.animate && "overflow-x-clip",
          h.props.className,
        ),
      )
      .onMount(AnimateStep(h.props))
      .children(
        h.div
          .attrs({
            "data-slot": "stepper-exit",
            inert: "",
            "aria-hidden": "true",
          })
          .class(stepperClasses.transitionOverlay),
        h.div
          .attr("data-slot", "stepper-panel")
          .class(stepperClasses.transitionContent)
          .children(h.slots.content),
      );
  },
});
