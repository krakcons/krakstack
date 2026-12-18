"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { DateTime, Effect } from "effect";
import { CalendarDays, X } from "lucide-react";
import { enUS, fr } from "react-day-picker/locale";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import {
  InputGroup,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { cn } from "@/lib/utils";
import { resolveDateInputClasses } from "../classes";
import {
  getDateInputState,
  parseDateOnly,
  type DateInputSharedProps,
} from "../schema";
import {
  getDateInputError,
  getDateInputMessages,
  getDateInputToday,
} from "../index";
export { DateOnlySchema, getDateInputState, parseDateOnly } from "../schema";

export type { DateInputMessages } from "../schema";

// Supply the focus ref missing from the installed Calendar day-button wrapper.
const DateInputDayButton = (
  props: ComponentProps<typeof CalendarDayButton>,
) => {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // The popup can still be measuring its position when the day receives focus.
    if (props.modifiers.focused) ref.current?.focus({ preventScroll: true });
  }, [props.modifiers.focused]);
  const buttonProps = { ...props, ref };
  return <CalendarDayButton {...buttonProps} />;
};
export type DateInputProps = DateInputSharedProps & {
  onValueChange: (value: string) => void;
  calendarClassNames?: ComponentProps<typeof Calendar>["classNames"];
};

export const DateInput = ({
  classes: classOverrides,
  value,
  onValueChange,
  min,
  max,
  label,
  name,
  required,
  disabled,
  readOnly,
  clearable = true,
  description,
  locale: override,
  timeZone,
  messages,
  className,
  inputClassName,
  actionClassName,
  contentClassName,
  calendarClassName,
  calendarClassNames,
}: DateInputProps) => {
  const dateInputClasses = resolveDateInputClasses(classOverrides);
  const id = useId();
  const language = useKrakstackLocale(override);
  const copy = getDateInputMessages(language, messages);
  const [today, setToday] = useState<Date>();
  const open = today !== undefined;
  const status = getDateInputState({ value, min, max });
  const error = getDateInputError(status, copy);
  const selected = status === "valid" ? parseDateOnly(value) : undefined;
  const minimum = min ? parseDateOnly(min) : undefined;
  const maximum = max ? parseDateOnly(max) : undefined;
  const locked = disabled || readOnly;
  const actionsClass = cn(dateInputClasses.actions, actionClassName);
  const describedBy =
    [description && `${id}-description`, error && `${id}-error`]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div
      data-slot="date-input"
      data-state={status}
      className={cn(dateInputClasses.root, className)}
    >
      <label
        htmlFor={id}
        data-slot="date-input-label"
        className={dateInputClasses.label}
      >
        {label ?? copy.label}
      </label>
      <InputGroup
        data-slot="date-input-controls"
        className="min-w-0 gap-1 pe-1 data-[disabled]:opacity-50 [&>input:disabled]:opacity-100"
        data-disabled={disabled || undefined}
      >
        <InputGroupInput
          ref={(element) => {
            element?.setCustomValidity(error ?? "");
          }}
          data-component="date-input-input"
          id={id}
          name={name}
          value={value}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={language.startsWith("fr") ? "AAAA-MM-JJ" : "YYYY-MM-DD"}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(dateInputClasses.dateText, inputClassName)}
          onChange={(event) => {
            if (!locked) onValueChange(event.target.value);
          }}
        />
        {clearable && value ? (
          <InputGroupButton
            type="button"
            size="icon-xs"
            className={actionsClass}
            data-component="date-input-clear"
            disabled={locked}
            aria-label={copy.clear}
            onClick={() => onValueChange("")}
          >
            <X aria-hidden="true" />
          </InputGroupButton>
        ) : null}
        <Popover
          open={open && !locked && status !== "invalid-range"}
          onOpenChange={(next) =>
            setToday(
              next
                ? DateTime.toDateUtc(
                    Effect.runSync(getDateInputToday(timeZone)),
                  )
                : undefined,
            )
          }
        >
          <PopoverTrigger
            render={
              <InputGroupButton
                type="button"
                size="icon-xs"
                className={actionsClass}
                disabled={locked || status === "invalid-range"}
                aria-label={copy.open}
                data-component="date-input-trigger"
              />
            }
          >
            <CalendarDays aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent
            // Let Calendar's autoFocus select the active day instead of the first nav button.
            initialFocus={false}
            align="end"
            data-component="date-input-content"
            className={cn(
              "w-auto max-w-[calc(100vw-2rem)] gap-0 p-0",
              contentClassName,
            )}
          >
            <PopoverTitle className="sr-only">
              {label ?? copy.label}
            </PopoverTitle>
            {open ? (
              <Calendar
                components={{ DayButton: DateInputDayButton }}
                mode="single"
                required
                autoFocus
                timeZone="UTC"
                today={today}
                locale={language.startsWith("fr") ? fr : enUS}
                selected={selected}
                defaultMonth={selected ?? minimum ?? maximum ?? today}
                startMonth={minimum}
                endMonth={maximum}
                disabled={[
                  ...(minimum ? [{ before: minimum }] : []),
                  ...(maximum ? [{ after: maximum }] : []),
                ]}
                className={calendarClassName}
                classNames={calendarClassNames}
                onSelect={(date) => {
                  if (locked) return;
                  const next = date.toISOString().slice(0, 10);
                  if (getDateInputState({ value: next, min, max }) !== "valid")
                    return;
                  onValueChange(next);
                  setToday(undefined);
                }}
              />
            ) : null}
          </PopoverContent>
        </Popover>
      </InputGroup>
      {description ? (
        <p
          id={`${id}-description`}
          data-slot="date-input-description"
          className={dateInputClasses.hint}
        >
          {description}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          data-slot="date-input-error"
          role="status"
          className={dateInputClasses.error}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
};
