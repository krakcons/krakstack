"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { resolveTimeInputClasses } from "../classes";
import {
  getTimeInputState,
  parseTimeValue,
  formatTimeValue,
  getTimeIntervals,
  timePrecisionUnit,
  normalizeNativeTime,
  type TimeInputSharedProps,
} from "../schema";
import { getTimeInputMessages, timeInputError } from "../index";
export type { TimeInputMessages } from "../schema";
export {
  TimeOnlySchema,
  MinuteStepSchema,
  getTimeInputState,
  parseTimeOnly,
  Time12HourSchema,
  parse12HourTime,
  TimeSecondSchema,
  TimeMillisecondSchema,
  parseTimeValue,
  formatTimeValue,
  type TimePrecision,
} from "../schema";

export type TimeInputProps = TimeInputSharedProps & {
  onValueChange: (value: string) => void;
};
const pad = (value: number) => String(value).padStart(2, "0");
const actionClassName =
  "bg-clip-padding hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent";

const TimeColumn = ({
  slotClasses,
  label,
  values,
  selected,
  onSelect,
  className,
  optionClassName,
  format = pad,
}: {
  slotClasses: ReturnType<typeof resolveTimeInputClasses>;
  label: string;
  values: number[];
  selected: number;
  onSelect: (value: number) => void;
  className?: string;
  optionClassName?: string;
  format?: (value: number) => string;
}) => {
  const id = useId();
  const focusOnSelection = useRef(false);
  const viewport = useRef<HTMLDivElement>(null);
  const selectedOption = useRef<HTMLButtonElement>(null);
  const choicesKey = values.join(",");
  // Center only when selection/options change, never in response to ordinary renders or scrolling.
  useLayoutEffect(() => {
    const container = viewport.current;
    const option = selectedOption.current;
    if (container && option) {
      container.scrollTop =
        option.offsetTop - (container.clientHeight - option.offsetHeight) / 2;
    }
  }, [selected, choicesKey]);
  return (
    <div
      data-slot="time-input-column"
      className={cn(slotClasses.root, className)}
    >
      <p
        id={id}
        data-slot="time-input-column-label"
        className="text-muted-foreground text-center text-xs font-medium"
      >
        {label}
      </p>
      <div
        ref={viewport}
        role="radiogroup"
        aria-labelledby={id}
        data-slot="time-input-options"
        className={slotClasses.choices}
      >
        {values.map((value) => (
          <Button
            key={value}
            type="button"
            role="radio"
            aria-checked={value === selected}
            tabIndex={value === selected ? 0 : -1}
            variant={value === selected ? "secondary" : "ghost"}
            data-component="time-input-option"
            className={cn(
              "w-full min-w-0 shrink-0 px-1 tabular-nums",
              optionClassName,
            )}
            ref={(element) => {
              if (value === selected) selectedOption.current = element;
              if (element && value === selected && focusOnSelection.current) {
                element.focus({ preventScroll: true });
                focusOnSelection.current = false;
              }
            }}
            onClick={() => onSelect(value)}
            onKeyDown={(event) => {
              const index = values.indexOf(value);
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? values.length - 1
                    : event.key === "ArrowDown" || event.key === "ArrowRight"
                      ? (index + 1) % values.length
                      : event.key === "ArrowUp" || event.key === "ArrowLeft"
                        ? (index - 1 + values.length) % values.length
                        : undefined;
              if (next === undefined) return;
              event.preventDefault();
              focusOnSelection.current = true;
              onSelect(values[next]!);
            }}
          >
            {format(value)}
          </Button>
        ))}
      </div>
    </div>
  );
};

export const TimeInput = ({
  classes: classOverrides,
  value,
  onValueChange,
  min,
  max,
  minuteStep = 1,
  precision = "minute",
  hourCycle = 12,
  label,
  name,
  required,
  disabled,
  readOnly,
  clearable = true,
  description,
  locale: override,
  messages,
  className,
  inputClassName,
  contentClassName,
  columnClassName,
  optionClassName,
}: TimeInputProps) => {
  const timeInputClasses = resolveTimeInputClasses(classOverrides);
  const id = useId();
  const language = useKrakstackLocale(override);
  const copy = getTimeInputMessages(language, messages);
  const [open, setOpen] = useState(false);
  const status = getTimeInputState({
    value,
    min,
    max,
    minuteStep,
    precision,
  });
  const parsedValue = parseTimeValue(value, precision);
  const error = timeInputError(status, precision, copy);
  const locked = disabled || readOnly;
  const showClear = clearable && value !== "";
  const unit = timePrecisionUnit(precision);
  const intervals =
    status === "invalid-range"
      ? []
      : getTimeIntervals(
          min === undefined ? 0 : parseTimeValue(min, precision)!,
          max === undefined
            ? 86_400_000 - unit
            : parseTimeValue(max, precision)!,
          minuteStep,
          precision,
        );
  const selected =
    status === "valid" ? parsedValue! : (intervals[0]?.start ?? 0);
  const hour = Math.floor(selected / 3_600_000);
  const minute = Math.floor(selected / 60_000) % 60;
  const second = Math.floor(selected / 1000) % 60;
  const period = Math.floor(hour / 12);
  const periods = [
    ...new Set(intervals.map(({ minute }) => Math.floor(minute / 720))),
  ];
  const hours = [
    ...new Set(
      intervals
        .filter(
          ({ minute }) =>
            hourCycle === 24 || Math.floor(minute / 720) === period,
        )
        .map(({ minute }) => Math.floor(minute / 60)),
    ),
  ].sort((left, right) => left - right);
  const minutes = intervals
    .filter(({ minute }) => Math.floor(minute / 60) === hour)
    .map(({ minute }) => minute % 60);
  const current = intervals.find(
    (interval) => interval.minute === Math.floor(selected / 60_000),
  );
  const seconds = Array.from({ length: 60 }, (_, second) => second).filter(
    (second) => {
      const start = hour * 3_600_000 + minute * 60_000 + second * 1000;
      return (
        current && start <= current.end && start + 1000 - unit >= current.start
      );
    },
  );
  const milliseconds = Array.from(
    { length: 1000 },
    (_, millisecond) => millisecond,
  ).filter((millisecond) => {
    const time = Math.floor(selected / 1000) * 1000 + millisecond;
    return current && time >= current.start && time <= current.end;
  });
  const selectClosest = (desired: number, choices = intervals) => {
    const candidates = choices.map(({ start, end }) =>
      Math.max(start, Math.min(end, desired)),
    );
    const closest = candidates.reduce<number | undefined>(
      (best, time) =>
        best === undefined ||
        Math.abs(time - desired) < Math.abs(best - desired)
          ? time
          : best,
      undefined,
    );
    if (closest !== undefined) select(closest);
  };
  const select = (time: number) => {
    const next = formatTimeValue(time, precision);
    if (
      !locked &&
      getTimeInputState({ value: next, min, max, minuteStep, precision }) ===
        "valid"
    ) {
      onValueChange(next);
    }
  };
  const describedBy =
    [description && `${id}-description`, error && `${id}-error`]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div
      data-slot="time-input"
      data-state={status}
      className={cn(timeInputClasses.root, className)}
    >
      <label
        htmlFor={id}
        data-slot="time-input-label"
        className={timeInputClasses.label}
      >
        {label ?? copy.label}
      </label>
      <input type="hidden" name={name} value={value} disabled={disabled} />
      <InputGroup
        data-slot="time-input-controls"
        className="min-w-0 gap-1 pe-1 data-[disabled]:opacity-50 [&>input:disabled]:opacity-100"
        data-disabled={disabled || undefined}
      >
        <InputGroupInput
          id={id}
          type="time"
          step={unit / 1000}
          value={value}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          ref={(element) => {
            element?.setCustomValidity(error ?? "");
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          data-component="time-input-input"
          className={cn(timeInputClasses.input, inputClassName)}
          onChange={(event) => {
            if (!locked) {
              onValueChange(
                normalizeNativeTime(event.currentTarget.value, precision),
              );
            }
          }}
        />
        {showClear ? (
          <InputGroupButton
            size="icon-xs"
            className={actionClassName}
            data-component="time-input-clear"
            disabled={locked}
            aria-label={copy.clear}
            onClick={() => onValueChange("")}
          >
            <X aria-hidden="true" />
          </InputGroupButton>
        ) : null}
        <Popover
          open={open && !locked && status !== "invalid-range"}
          onOpenChange={setOpen}
        >
          <PopoverTrigger
            render={
              <InputGroupButton
                size="icon-xs"
                className={actionClassName}
                disabled={locked || status === "invalid-range"}
                aria-label={copy.open}
                data-component="time-input-trigger"
              />
            }
          >
            <Clock aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent
            align="end"
            data-component="time-input-content"
            className={cn(
              "max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] gap-3 overflow-y-auto",
              precision === "millisecond"
                ? timeInputClasses.widePanel
                : precision === "second"
                  ? timeInputClasses.standardPanel
                  : timeInputClasses.narrowPanel,
              contentClassName,
            )}
          >
            <PopoverTitle className="sr-only">
              {label ?? copy.label}
            </PopoverTitle>
            <div
              data-slot="time-input-columns"
              className={cn(
                "grid gap-3",
                precision === "millisecond"
                  ? hourCycle === 12
                    ? "grid-cols-5"
                    : "grid-cols-4"
                  : precision === "second"
                    ? hourCycle === 12
                      ? "grid-cols-4"
                      : "grid-cols-3"
                    : hourCycle === 12
                      ? "grid-cols-3"
                      : "grid-cols-2",
              )}
            >
              <TimeColumn
                slotClasses={timeInputClasses}
                label={copy.hours}
                values={hours}
                selected={hour}
                className={columnClassName}
                format={
                  hourCycle === 12 ? (hour) => String(hour % 12 || 12) : pad
                }
                optionClassName={optionClassName}
                onSelect={(nextHour) => {
                  selectClosest(
                    nextHour * 3_600_000 + (selected % 3_600_000),
                    intervals.filter(
                      ({ minute }) => Math.floor(minute / 60) === nextHour,
                    ),
                  );
                }}
              />
              <TimeColumn
                slotClasses={timeInputClasses}
                label={copy.minutes}
                values={minutes}
                selected={minute}
                className={columnClassName}
                optionClassName={optionClassName}
                onSelect={(minute) =>
                  selectClosest(
                    hour * 3_600_000 + minute * 60_000 + (selected % 60_000),
                    intervals.filter(
                      (interval) => interval.minute === hour * 60 + minute,
                    ),
                  )
                }
              />
              {precision !== "minute" ? (
                <TimeColumn
                  slotClasses={timeInputClasses}
                  label={copy.seconds}
                  values={seconds}
                  selected={second}
                  className={columnClassName}
                  optionClassName={optionClassName}
                  onSelect={(second) => {
                    const start =
                      Math.floor(selected / 60_000) * 60_000 + second * 1000;
                    if (current)
                      selectClosest(start + (selected % 1000), [
                        {
                          ...current,
                          start: Math.max(current.start, start),
                          end: Math.min(current.end, start + 1000 - unit),
                        },
                      ]);
                  }}
                />
              ) : null}
              {precision === "millisecond" ? (
                <TimeColumn
                  slotClasses={timeInputClasses}
                  label={copy.milliseconds}
                  values={milliseconds}
                  selected={selected % 1000}
                  format={(value) => String(value).padStart(3, "0")}
                  className={columnClassName}
                  optionClassName={optionClassName}
                  onSelect={(millisecond) =>
                    select(Math.floor(selected / 1000) * 1000 + millisecond)
                  }
                />
              ) : null}
              {hourCycle === 12 ? (
                <TimeColumn
                  slotClasses={timeInputClasses}
                  label={copy.period}
                  values={periods}
                  selected={period}
                  format={(value) => (value === 0 ? "AM" : "PM")}
                  className={columnClassName}
                  optionClassName={optionClassName}
                  onSelect={(nextPeriod) => {
                    const desired =
                      ((hour % 12) + nextPeriod * 12) * 3_600_000 +
                      (selected % 3_600_000);
                    selectClosest(
                      desired,
                      intervals.filter(
                        ({ minute }) => Math.floor(minute / 720) === nextPeriod,
                      ),
                    );
                  }}
                />
              ) : null}
            </div>
            <Button
              type="button"
              variant="outline"
              data-component="time-input-done"
              onClick={() => setOpen(false)}
            >
              {copy.done}
            </Button>
          </PopoverContent>
        </Popover>
      </InputGroup>
      {description ? (
        <p
          id={`${id}-description`}
          data-slot="time-input-description"
          className={timeInputClasses.hint}
        >
          {description}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          data-slot="time-input-error"
          role="status"
          className={timeInputClasses.error}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
};
