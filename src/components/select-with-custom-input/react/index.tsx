"use client";

import { useId, useRef } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { cn } from "@/lib/utils";

import { resolveSelectWithCustomInputClasses } from "../classes";
import {
  getSelectedOption,
  optionChange,
  selectWithCustomInputPlaceholder,
} from "../index";
import type {
  SelectWithCustomInputSharedProps,
  SelectWithCustomInputValue,
} from "../schema";
export type {
  SelectWithCustomInputOption,
  SelectWithCustomInputValue,
} from "../schema";
export type SelectWithCustomInputProps = SelectWithCustomInputSharedProps & {
  onValueChange: (value: SelectWithCustomInputValue | null) => void;
};

/** Option identifiers and custom text stay separate; the host owns the option catalog. */
export const SelectWithCustomInput = ({
  classes: classOverrides,
  label,
  options,
  value,
  onValueChange,
  name,
  customName,
  required,
  disabled,
  readOnly,
  placeholder,
  description,
  error,
  locale,
  className,
  triggerClassName,
  contentClassName,
  inputClassName,
}: SelectWithCustomInputProps) => {
  const selectWithCustomInputClasses =
    resolveSelectWithCustomInputClasses(classOverrides);
  const id = useId();
  const language = useKrakstackLocale(locale);
  const selected = getSelectedOption({ label, options, value });
  const input = useRef<HTMLInputElement>(null);
  const focusInput = useRef(false);
  const describedBy =
    [description && `${id}-description`, error && `${id}-error`]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div
      data-slot="select-with-custom-input"
      data-state={selected?.input ? "custom" : "preset"}
      className={cn(selectWithCustomInputClasses.root, className)}
    >
      <label
        htmlFor={id}
        data-slot="select-with-custom-input-label"
        className={selectWithCustomInputClasses.label}
      >
        {label}
      </label>
      <Select
        items={options}
        value={value?.option ?? null}
        name={name}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        onValueChange={(next) => {
          const result = optionChange(
            { label, options, value, disabled, readOnly },
            next,
          );
          if (result === undefined) return;
          focusInput.current = result?.customValue !== undefined;
          onValueChange(result);
        }}
      >
        <SelectTrigger
          id={id}
          data-component="select-with-custom-input-trigger"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(selectWithCustomInputClasses.select, triggerClassName)}
        >
          <SelectValue
            placeholder={
              placeholder ?? selectWithCustomInputPlaceholder(language)
            }
          />
        </SelectTrigger>
        <SelectContent
          data-component="select-with-custom-input-content"
          className={contentClassName}
          finalFocus={() => {
            const target = focusInput.current ? input.current : null;
            focusInput.current = false;
            return target ?? true;
          }}
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selected?.input ? (
        <div
          data-slot="select-with-custom-input-field"
          className={selectWithCustomInputClasses.customField}
        >
          <label
            htmlFor={`${id}-custom`}
            className={selectWithCustomInputClasses.label}
          >
            {selected.input.label}
          </label>
          <Input
            ref={input}
            id={`${id}-custom`}
            data-component="select-with-custom-input-text"
            name={customName ?? (name ? `${name}Custom` : undefined)}
            value={value?.customValue ?? ""}
            disabled={disabled}
            readOnly={readOnly}
            required={selected.input.required}
            maxLength={selected.input.maxLength}
            placeholder={selected.input.placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={inputClassName}
            onChange={(event) => {
              if (!disabled && !readOnly)
                onValueChange({
                  option: selected.value,
                  customValue: event.target.value,
                });
            }}
          />
        </div>
      ) : null}
      {description ? (
        <p
          id={`${id}-description`}
          data-slot="select-with-custom-input-description"
          className={selectWithCustomInputClasses.hint}
        >
          {description}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          data-slot="select-with-custom-input-error"
          role="alert"
          className={selectWithCustomInputClasses.error}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
};
