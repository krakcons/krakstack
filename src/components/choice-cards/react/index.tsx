import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { resolveChoiceCardsClasses } from "../classes";
import { toggleChoice } from "../index";
import type { ChoiceCardOptionShared, ChoiceCardsSharedProps } from "../schema";

export type ChoiceCardOption = Omit<
  ChoiceCardOptionShared,
  "label" | "description"
> & {
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
};

type ReactContent = {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  options: readonly ChoiceCardOption[];
  onBlur?: () => void;
};

type WithReactContent<Props extends ChoiceCardsSharedProps> =
  Props extends ChoiceCardsSharedProps
    ? Omit<Props, keyof ReactContent> &
        ReactContent & {
          onValueChange: (
            value: Props["mode"] extends "single" ? string : string[],
          ) => void;
        }
    : never;

export type ChoiceCardsProps = WithReactContent<ChoiceCardsSharedProps>;

/** Native inputs retain browser keyboard navigation and form submission. */
export const ChoiceCards = (props: ChoiceCardsProps) => {
  const choiceCardsClasses = resolveChoiceCardsClasses(props.classes);
  const id = useId();
  const describedBy =
    [
      props.description ? `${id}-description` : undefined,
      props.error ? `${id}-error` : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <fieldset
      data-slot="choice-cards"
      disabled={props.disabled}
      aria-describedby={describedBy}
      aria-invalid={props.error ? true : undefined}
      className={cn(choiceCardsClasses.root, props.containerClassName)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          props.onBlur?.();
      }}
    >
      <legend
        data-slot="choice-cards-label"
        className={choiceCardsClasses.label}
      >
        {props.label}
      </legend>
      {props.description ? (
        <p id={`${id}-description`} className={choiceCardsClasses.description}>
          {props.description}
        </p>
      ) : null}
      <div
        data-slot="choice-cards-grid"
        className={cn(choiceCardsClasses.grid, props.className)}
      >
        {props.options.map((option) => (
          <label
            data-slot="choice-card"
            data-state={
              (
                props.mode === "single"
                  ? props.value === option.value
                  : props.value.includes(option.value)
              )
                ? "checked"
                : "unchecked"
            }
            data-disabled={props.disabled || option.disabled || undefined}
            key={option.value}
            className="bg-card has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-ring flex cursor-pointer items-start gap-3 rounded-lg border p-4 text-sm transition-colors has-focus-visible:ring-2 has-disabled:cursor-not-allowed has-disabled:opacity-50"
          >
            <input
              type={props.mode === "single" ? "radio" : "checkbox"}
              name={props.name}
              value={option.value}
              disabled={option.disabled}
              required={props.mode === "single" ? props.required : undefined}
              checked={
                props.mode === "single"
                  ? props.value === option.value
                  : props.value.includes(option.value)
              }
              aria-invalid={props.error ? true : undefined}
              aria-describedby={describedBy}
              className={choiceCardsClasses.radio}
              onChange={(event) => {
                if (props.mode === "single") props.onValueChange(option.value);
                else
                  props.onValueChange(
                    toggleChoice(
                      props.value,
                      option.value,
                      event.target.checked,
                    ),
                  );
              }}
            />
            {option.icon ? (
              <span aria-hidden="true" className="shrink-0 [&_svg]:size-5">
                {option.icon}
              </span>
            ) : null}
            <span className={choiceCardsClasses.optionDetails}>
              <span className="font-medium">{option.label}</span>
              {option.description ? (
                <span className="text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
      {props.error ? (
        <p id={`${id}-error`} role="alert" className={choiceCardsClasses.error}>
          {props.error}
        </p>
      ) : null}
    </fieldset>
  );
};
