import { useId, useLayoutEffect, useRef, type ComponentProps } from "react";
import {
  getCountries,
  getCountryCallingCode,
  type CountryCode,
} from "libphonenumber-js/max";
import { Input } from "@/components/ui/input";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { Button } from "@/components/ui/button";
import { VirtualizedCombobox } from "@/components/ui/virtualized-combobox";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

import { resolvePhoneNumberInputClasses } from "../classes";
import {
  changeNational,
  changePhoneDraft,
  formatPhoneOnBlur,
  getPhoneNumberView,
  phoneCaretOffset,
  phoneDeletion,
  phoneNumberMessages,
  type PhoneNumberDetails,
} from "../index";
import type { PhoneNumberSharedProps } from "../schema";
export { normalizePhoneNumber, type PhoneNumberDetails } from "../index";
export type PhoneNumberInputProps = Omit<
  ComponentProps<typeof Input>,
  keyof PhoneNumberSharedProps | "defaultValue" | "onChange" | "type"
> &
  PhoneNumberSharedProps & {
    onCountryChange: (country: CountryCode) => void;
    onValueChange: (value: string, details: PhoneNumberDetails | null) => void;
  };
export const PhoneNumberInput = ({
  classes: classOverrides,
  value,
  country,
  onCountryChange,
  onValueChange,
  countries = getCountries(),
  locale,
  label,
  id,
  onBlur,
  name,
  withExtension = false,
  onKeyDown,
  className,
  containerClassName,
  contentClassName,
  ...props
}: PhoneNumberInputProps) => {
  const phoneNumberInputClasses =
    resolvePhoneNumberInputClasses(classOverrides);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const language = useKrakstackLocale(locale);
  const copy = phoneNumberMessages(language);
  const {
    options,
    items,
    valid,
    callingCode,
    extension,
    nationalDigits,
    nationalValue,
  } = getPhoneNumberView({ value, country, countries }, language);
  const pendingCaret = useRef<{
    element: HTMLInputElement;
    digits: number;
  } | null>(null);
  useLayoutEffect(() => {
    const pending = pendingCaret.current;
    if (!pending) return;
    pendingCaret.current = null;
    const position = phoneCaretOffset(pending.element.value, pending.digits);
    pending.element.setSelectionRange(position, position);
  });
  const emitNational = (draft: string, nextExtension = extension) => {
    const next = changeNational(draft, callingCode, nextExtension, country);
    if (!next) {
      pendingCaret.current = null;
      return;
    }
    onValueChange(next.value, next.details);
  };
  const countryLabel = copy.country;
  return (
    <div
      data-slot="phone-number-input"
      className={cn(phoneNumberInputClasses.root, containerClassName)}
    >
      <label
        data-slot="phone-number-label"
        htmlFor={inputId}
        className={phoneNumberInputClasses.label}
      >
        {label ?? copy.label}
      </label>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={value}
          disabled={props.disabled}
        />
      ) : null}
      <div data-slot="phone-number-controls" className="flex min-w-0 gap-2">
        <VirtualizedCombobox
          ariaLabel={countryLabel}
          locale={language}
          items={items}
          value={items.find((item) => item.value === country) ?? null}
          placeholder={country}
          emptyLabel={copy.empty}
          contentClassName={cn(
            phoneNumberInputClasses.countryPopup,
            contentClassName,
          )}
          disabled={props.disabled || props.readOnly}
          trigger={
            <Button
              type="button"
              variant="outline"
              aria-label={countryLabel}
              disabled={props.disabled || props.readOnly}
              className="shrink-0 gap-1.5 px-2.5"
            >
              <span>{country}</span>
              <span className="text-muted-foreground">+{callingCode}</span>
              <ChevronsUpDown
                aria-hidden="true"
                className="size-3.5 opacity-60"
              />
            </Button>
          }
          onValueChange={(item) => {
            const selected = options.find((option) => option === item?.value);
            if (!selected || selected === country) return;
            const next = changeNational(
              nationalDigits,
              getCountryCallingCode(selected),
              extension,
              selected,
            );
            if (!next) return;
            onCountryChange(selected);
            onValueChange(next.value, next.details);
          }}
        />
        <Input
          {...props}
          data-component="phone-number-national"
          id={inputId}
          type="tel"
          inputMode="numeric"
          autoComplete={props.autoComplete ?? "tel-national"}
          className={cn(phoneNumberInputClasses.numberInput, className)}
          value={nationalValue}
          aria-invalid={Boolean(value) && !valid}
          aria-describedby={`${inputId}-status ${props["aria-describedby"] ?? ""}`}
          onChange={(event) => {
            const draft = event.target.value;
            const next = changePhoneDraft(
              draft,
              callingCode,
              extension,
              country,
              options,
            );
            if (!next) return;
            if (next.keepCaret)
              pendingCaret.current = {
                element: event.target,
                digits: draft
                  .slice(0, event.target.selectionStart ?? draft.length)
                  .replace(/\D/g, "").length,
              };
            if (next.country !== country) onCountryChange(next.country);
            onValueChange(next.value, next.details);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (
              event.defaultPrevented ||
              props.readOnly ||
              props.disabled ||
              event.ctrlKey ||
              event.metaKey ||
              event.altKey
            )
              return;
            // Formatting belongs to the component, never to the typed input.
            if (event.key.length === 1 && /\D/.test(event.key)) {
              event.preventDefault();
              return;
            }
            const element = event.currentTarget;
            const next = phoneDeletion(
              nationalValue,
              element.selectionStart ?? 0,
              element.selectionEnd,
              event.key,
            );
            if (!next) return;
            event.preventDefault();
            pendingCaret.current = { element, digits: next.digits };
            emitNational(next.draft);
          }}
          onBlur={(event) => {
            if (!props.readOnly && !props.disabled && valid) {
              const formatted = formatPhoneOnBlur(value, country);
              if (formatted && formatted !== value)
                onValueChange(formatted, valid);
            }
            onBlur?.(event);
          }}
        />
      </div>
      {withExtension || extension ? (
        <div
          data-slot="phone-number-extension"
          className={phoneNumberInputClasses.extension}
        >
          <label
            htmlFor={`${inputId}-extension`}
            className={phoneNumberInputClasses.hint}
          >
            {copy.extension}
          </label>
          <Input
            id={`${inputId}-extension`}
            type="text"
            inputMode="numeric"
            value={extension}
            disabled={props.disabled}
            readOnly={props.readOnly}
            onChange={(event) =>
              emitNational(
                nationalDigits,
                event.target.value.replace(/\D/g, ""),
              )
            }
          />
        </div>
      ) : null}
      <p
        data-slot="phone-number-status"
        id={`${inputId}-status`}
        className={phoneNumberInputClasses.hint}
      >
        {valid
          ? `${valid.e164}${valid.extension ? ` ext. ${valid.extension}` : ""}`
          : copy.status}
      </p>
    </div>
  );
};
