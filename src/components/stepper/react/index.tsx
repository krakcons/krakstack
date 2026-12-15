import { Check, CircleAlert } from "lucide-react";
import {
  Component,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from "react";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { cn } from "@/lib/utils";

import { resolveStepperClasses } from "../classes";
import {
  canSelectStep,
  stepperMessages,
  type StepperMessageTranslations,
} from "../index";
import type {
  StepperProps as SharedProps,
  StepperStep as SharedStep,
  StepperContentProps as SharedContent,
} from "../schema";
export type { StepperMessages, StepperMessageTranslations } from "../index";

export type StepperStep = SharedStep & {
  icon?: ReactNode;
};

export type StepperProps = Omit<ComponentProps<"nav">, "children"> &
  Omit<SharedProps, "steps" | "messages"> & {
    steps: readonly StepperStep[];
    onStepSelect?: (step: StepperStep) => void;
    messages?: StepperMessageTranslations;
  };

/** Controlled progress navigation, not a form or workflow engine. */
export const Stepper = ({
  classes: classOverrides,
  steps,
  currentStep,
  onStepSelect,
  variant = "labelled",
  orientation = "horizontal",
  locale: localeOverride,
  messages,
  className,
  "aria-label": ariaLabel,
  ...props
}: StepperProps) => {
  const stepperClasses = resolveStepperClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const labels = stepperMessages(locale, messages);
  const currentIndex = steps.findIndex((step) => step.id === currentStep);
  if (steps.length === 0 || currentIndex < 0) return null;

  return (
    <nav
      {...props}
      aria-label={ariaLabel ?? labels.label}
      data-slot="stepper"
      data-variant={variant}
      data-orientation={orientation}
      className={cn("min-w-0", className)}
    >
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {labels.progress(currentIndex + 1, steps.length)}
      </p>
      <ol
        data-slot="stepper-list"
        className={cn(
          stepperClasses.steps,
          variant === "underline" && stepperClasses.underlineSteps,
          variant === "underline" &&
            orientation === "horizontal" &&
            "justify-center",
          orientation === "vertical" && "flex-col",
          orientation === "responsive" && "lg:flex-col",
        )}
      >
        {steps.map((step, index) => {
          const active = step.id === currentStep;
          const state = step.state ?? "upcoming";
          const content = (
            <>
              {variant === "segmented" ? (
                <span
                  data-slot="stepper-indicator"
                  aria-hidden="true"
                  className={cn(
                    "bg-muted block h-1.5 w-full rounded-full motion-safe:transition-colors motion-safe:duration-150",
                    state === "completed" && "bg-primary/50",
                    active && "bg-primary",
                    state === "error" && "bg-destructive",
                  )}
                />
              ) : variant === "labelled" ? (
                <span
                  data-slot="stepper-indicator"
                  aria-hidden="true"
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium motion-safe:transition-colors motion-safe:duration-150 [&_svg]:size-4",
                    state === "completed" &&
                      stepperClasses.labelledCompletedIndicator,
                    active && stepperClasses.labelledActiveIndicator,
                    state === "error" && stepperClasses.labelledErrorIndicator,
                  )}
                >
                  {state === "error" ? (
                    <CircleAlert />
                  ) : state === "completed" && !active ? (
                    <Check />
                  ) : (
                    (step.icon ?? index + 1)
                  )}
                </span>
              ) : null}
              <span
                className={cn(
                  stepperClasses.stepTitle,
                  variant === "segmented" && "sr-only",
                  orientation === "responsive" &&
                    variant === "labelled" &&
                    stepperClasses.responsiveStepLabel,
                )}
              >
                <span data-slot="stepper-label" className="block">
                  {step.label}
                </span>
                {step.description ? (
                  <span
                    data-slot="stepper-description"
                    className="text-muted-foreground block text-xs font-normal"
                  >
                    {step.description}
                  </span>
                ) : null}
                {state !== "upcoming" ? (
                  <span className="sr-only"> — {labels[state]}</span>
                ) : null}
                {step.disabledReason ? (
                  <span className="text-muted-foreground block text-xs font-normal">
                    {step.disabledReason}
                  </span>
                ) : null}
              </span>
            </>
          );
          const itemClassName = cn(
            stepperClasses.stepTrigger,
            variant === "labelled" && orientation === "horizontal"
              ? stepperClasses.responsiveStepTrigger
              : stepperClasses.verticalStepTrigger,
            variant === "labelled" && stepperClasses.labelledStepPadding,
            orientation === "responsive" &&
              stepperClasses.responsiveStepAlignment,
            variant === "underline" &&
              "w-auto justify-start rounded-none border-b-2 border-transparent py-3 text-left motion-safe:transition-colors motion-safe:duration-150",
            variant === "underline" && active && "border-foreground",
            active && stepperClasses.currentStep,
            state === "error" && "text-destructive",
          );
          return (
            <li
              data-slot="stepper-item"
              key={step.id}
              data-state={state}
              className={cn("min-w-0", variant !== "underline" && "flex-1")}
            >
              {onStepSelect ? (
                <button
                  data-slot="stepper-trigger"
                  type="button"
                  aria-current={active ? "step" : undefined}
                  aria-disabled={step.disabled || undefined}
                  title={step.disabledReason ?? step.label}
                  className={cn(itemClassName, stepperClasses.selectableStep)}
                  onClick={() => {
                    if (canSelectStep(step, currentStep)) onStepSelect(step);
                  }}
                >
                  {content}
                </button>
              ) : (
                <div
                  data-slot="stepper-trigger"
                  aria-current={active ? "step" : undefined}
                  className={itemClassName}
                >
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export type StepperContentProps = ComponentProps<"div"> & SharedContent;

type StepperPanelProps = {
  className: string;
  step: string;
  animate: boolean;
  panelRef: RefObject<HTMLDivElement | null>;
  snapshotRef: RefObject<HTMLElement | null>;
  children: ReactNode;
};

// Capture outgoing DOM before React replaces it, including current field values.
class StepperPanel extends Component<StepperPanelProps> {
  override getSnapshotBeforeUpdate(previous: StepperPanelProps) {
    if (!this.props.animate || previous.step === this.props.step) return null;
    const copy = this.props.panelRef.current?.cloneNode(true);
    return copy instanceof HTMLElement ? copy : null;
  }

  override componentDidUpdate(
    _previous: StepperPanelProps,
    _state: StepperPanel["state"],
    snapshot: HTMLElement | null,
  ) {
    this.props.snapshotRef.current = snapshot;
  }

  override render() {
    return (
      <div
        ref={this.props.panelRef}
        data-slot="stepper-panel"
        className={this.props.className}
      >
        {this.props.children}
      </div>
    );
  }
}

/** Keeps content mounted; callers own field state and route transitions. */
export const StepperContent = ({
  classes: classOverrides,
  step,
  direction = "none",
  animate = false,
  focusTarget,
  children,
  className,
  ...props
}: StepperContentProps) => {
  const stepperClasses = resolveStepperClasses(classOverrides);
  const content = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const exit = useRef<HTMLDivElement>(null);
  const snapshot = useRef<HTMLElement | null>(null);
  const previousStep = useRef(step);
  useLayoutEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    const element = content.current;
    const animatedPanel = panel.current;
    if (!element || !animatedPanel) return;
    if (focusTarget)
      animatedPanel
        .querySelector<HTMLElement>(focusTarget)
        ?.focus({ preventScroll: true });
    if (
      !animate ||
      direction === "none" ||
      !animatedPanel.animate ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const animation = animatedPanel.animate(
      [
        {
          transform: `translateX(${direction === "forward" ? "100%" : "-100%"})`,
        },
        { transform: "translateX(0)" },
      ],
      {
        duration: 500,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    );
    const outgoing = snapshot.current;
    const exitElement = exit.current;
    let exitAnimation: Animation | undefined;
    if (outgoing && exitElement) {
      outgoing.dataset.slot = "stepper-exiting-panel";
      // A visual copy must not duplicate IDs or participate in the host form.
      for (const node of outgoing.querySelectorAll("[id], [name]")) {
        node.removeAttribute("id");
        node.removeAttribute("name");
      }
      for (const node of outgoing.querySelectorAll(
        "input, select, textarea, button",
      )) {
        node.setAttribute("disabled", "");
      }
      exitElement.replaceChildren(outgoing);
      exitAnimation = animatedPanel.animate.call(
        outgoing,
        [
          { transform: "translateX(0)" },
          {
            transform: `translateX(${direction === "forward" ? "-100%" : "100%"})`,
          },
        ],
        {
          duration: 500,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards",
        },
      );
      exitAnimation.onfinish = () => exitElement.replaceChildren();
    }
    return () => {
      animation.cancel();
      exitAnimation?.cancel();
      exitElement?.replaceChildren();
    };
  }, [step, direction, animate, focusTarget]);

  return (
    <div
      {...props}
      ref={content}
      data-slot="stepper-content"
      className={cn(
        stepperClasses.transitionRoot,
        animate && "overflow-x-clip",
        className,
      )}
    >
      <div
        ref={exit}
        data-slot="stepper-exit"
        inert
        aria-hidden="true"
        className={stepperClasses.transitionOverlay}
      />
      <StepperPanel
        className={stepperClasses.transitionContent}
        step={step}
        animate={animate}
        panelRef={panel}
        snapshotRef={snapshot}
      >
        {children}
      </StepperPanel>
    </div>
  );
};
