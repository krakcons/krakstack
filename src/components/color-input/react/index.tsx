import { useState, type ComponentProps } from "react";

import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { cn } from "@/lib/utils";
import { resolveColorInputClasses } from "../classes";
import { defaultColor, getColorPickerMessages, normalizeHex } from "../index";
import type { ColorPickerSharedProps } from "../schema";
export type {
  ColorPickerMessages,
  ColorPickerMessageTranslations,
} from "../schema";

export type ColorInputProps = Omit<
  ComponentProps<"input">,
  | Exclude<
      keyof ColorPickerSharedProps,
      "aria-label" | "aria-invalid" | "aria-describedby"
    >
  | "onChange"
  | "type"
  | "size"
> &
  Omit<
    ColorPickerSharedProps,
    "aria-label" | "aria-invalid" | "aria-describedby"
  > & {
    onValueChange?: (value: string) => void;
  };

export const ColorInput = ({
  classes: classOverrides,
  value,
  defaultValue = defaultColor,
  onValueChange,
  locale: localeOverride,
  messages,
  className,
  contentClassName,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  ...inputProps
}: ColorInputProps) => {
  const colorInputClasses = resolveColorInputClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const copy = getColorPickerMessages(locale, messages);
  const [internalValue, setInternalValue] = useState(
    normalizeHex(defaultValue) ?? defaultColor,
  );
  const color = normalizeHex(value ?? internalValue) ?? defaultColor;
  const [draft, setDraft] = useState<string | null>(null);
  const [previousValue, setPreviousValue] = useState(value);

  // External changes (including form resets) supersede any incomplete draft.
  if (previousValue !== value) {
    setPreviousValue(value);
    if (draft === null || normalizeHex(draft) !== normalizeHex(value ?? ""))
      setDraft(null);
  }

  const commit = (next: string) => {
    const normalized = normalizeHex(next);
    if (!normalized) return;
    if (value === undefined) setInternalValue(normalized);
    if (normalized !== color) onValueChange?.(normalized);
  };

  return (
    <InputGroup
      data-component="color-picker"
      className={className}
      data-disabled={disabled || undefined}
    >
      <InputGroupInput
        {...inputProps}
        type="text"
        aria-label={ariaLabel ?? copy.input}
        aria-invalid={
          ariaInvalid ??
          (draft !== null && !normalizeHex(draft) ? true : undefined)
        }
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        readOnly={readOnly}
        value={draft ?? color}
        onChange={(event) => {
          setDraft(event.target.value);
          commit(event.target.value);
        }}
        onBlur={(event) => {
          // Invalid/incomplete text never replaces the last valid color.
          setDraft(null);
          onBlur?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            !event.defaultPrevented &&
            (event.key === "Enter" || event.key === "Escape")
          ) {
            setDraft(null);
          }
        }}
      />
      <span className={colorInputClasses.swatchContainer}>
        <input
          type="color"
          aria-label={copy.open}
          disabled={disabled || readOnly}
          value={color.toLowerCase()}
          className={cn(colorInputClasses.swatch, contentClassName)}
          onChange={(event) => {
            setDraft(null);
            commit(event.currentTarget.value);
          }}
        />
      </span>
    </InputGroup>
  );
};
