import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  TimeInputPropsSchema,
  formatTimeValue,
  getTimeIntervals,
  getTimeInputState,
  normalizeNativeTime,
  parseTimeValue,
  timePrecisionUnit,
  type TimeInputSharedProps,
  type TimePrecision,
} from "./schema";

const defaultMessages = {
  en: {
    label: "Time",
    open: "Open time picker",
    clear: "Clear time",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    milliseconds: "Milliseconds",
    period: "AM/PM",
    done: "Done",
    invalid: "Enter a valid time as HH:mm (00:00–23:59).",
    invalid12: "Enter a valid time with AM or PM, such as 09:30 AM.",
    invalidSecond: "Enter a valid time as HH:mm:ss (00:00:00–23:59:59).",
    invalidMillisecond:
      "Enter a valid time as HH:mm:ss.SSS (00:00:00.000–23:59:59.999).",
    invalid12Second:
      "Enter a valid time with seconds and AM or PM, such as 09:30:15 AM.",
    invalid12Millisecond:
      "Enter a valid time with milliseconds and AM or PM, such as 09:30:15.123 AM.",
    outOfRange: "Choose a time within the allowed range.",
    invalidRange: "The allowed time range or minute step is invalid.",
    offStep: "Choose a time that matches the minute step.",
  },
  fr: {
    label: "Heure",
    open: "Ouvrir le sélecteur d’heure",
    clear: "Effacer l’heure",
    hours: "Heures",
    minutes: "Minutes",
    seconds: "Secondes",
    milliseconds: "Millisecondes",
    period: "AM/PM",
    done: "Terminer",
    invalid: "Saisissez une heure valide au format HH:mm (00:00–23:59).",
    invalid12:
      "Saisissez une heure valide avec AM ou PM, par exemple 09:30 AM.",
    invalidSecond:
      "Saisissez une heure valide au format HH:mm:ss (00:00:00–23:59:59).",
    invalidMillisecond:
      "Saisissez une heure valide au format HH:mm:ss.SSS (00:00:00.000–23:59:59.999).",
    invalid12Second:
      "Saisissez une heure valide avec les secondes et AM ou PM, par exemple 09:30:15 AM.",
    invalid12Millisecond:
      "Saisissez une heure valide avec les millisecondes et AM ou PM, par exemple 09:30:15.123 AM.",
    outOfRange: "Choisissez une heure dans la plage autorisée.",
    invalidRange: "La plage horaire ou le pas des minutes est invalide.",
    offStep: "Choisissez une heure qui respecte le pas des minutes.",
  },
};

export const getTimeInputMessages = (
  locale = "en",
  messages?: TimeInputSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const TimeInputMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Cleared: {},
  Edited: { value: Schema.String },
  Picked: { value: Schema.String },
}).annotate({ identifier: "TimeInputMessage" });
export const TimeInputEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "TimeInputEvents" });
export const timeInputOptions = {
  name: "TimeInput",
  props: TimeInputPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
  }).annotate({ identifier: "TimeInputModel" }),
  message: TimeInputMessage,
  events: TimeInputEvents,
  restore: false,
} as const;

type Model = typeof timeInputOptions.model.Type;
type Message = typeof TimeInputMessage.Type;
type Event = typeof TimeInputEvents.Type;
type Context = Component.Update<Model, Message, Event, TimeInputSharedProps>;
type Step = Component.Step<Model, Message, Event>;
const changed = ($: Context, value: string): Model | Step =>
  $.props.disabled || $.props.readOnly
    ? $.model
    : $.evolve({}).emit(TimeInputEvents.ValueChanged({ value }));

export const timeInputBehaviours: {
  init: () => Model;
  update: (context: Context, message: Message) => Model | Step;
} = {
  init: (): Model => ({ open: false }),
  update: Component.define(timeInputOptions).update({
    Opened: ($) =>
      $.evolve({
        open:
          !$.props.disabled &&
          !$.props.readOnly &&
          getTimeInputState($.props) !== "invalid-range",
      }),
    Closed: ($) => $.evolve({ open: false }),
    Cleared: ($) => changed($, ""),
    Edited: ($, { value }) =>
      changed($, normalizeNativeTime(value, $.props.precision ?? "minute")),
    Picked: ($, { value }) =>
      getTimeInputState({ ...$.props, value }) === "valid"
        ? changed($, value)
        : $.model,
  }),
};

export const timeInputError = (
  status: ReturnType<typeof getTimeInputState>,
  precision: TimePrecision,
  copy: typeof defaultMessages.en,
) => {
  switch (status) {
    case "invalid":
      return precision === "minute"
        ? copy.invalid
        : precision === "second"
          ? copy.invalidSecond
          : copy.invalidMillisecond;
    case "out-of-range":
      return copy.outOfRange;
    case "invalid-range":
      return copy.invalidRange;
    case "off-step":
      return copy.offStep;
  }
};

const distinct = (items: number[]) => [...new Set(items)];
const pad = (value: number, width = 2) => String(value).padStart(width, "0");

export const getTimeInputColumns = (
  p: TimeInputSharedProps,
  status: ReturnType<typeof getTimeInputState>,
) => {
  const {
    value,
    min,
    max,
    minuteStep = 1,
    precision = "minute",
    hourCycle = 12,
  } = p;
  const unit = timePrecisionUnit(precision);
  const intervals =
    status === "invalid-range"
      ? []
      : getTimeIntervals(
          min === undefined ? 0 : (parseTimeValue(min, precision) ?? 0),
          max === undefined
            ? 86_400_000 - unit
            : (parseTimeValue(max, precision) ?? 0),
          minuteStep,
          precision,
        );
  type Interval = (typeof intervals)[number];
  const selected =
    (status === "valid" ? parseTimeValue(value, precision) : undefined) ??
    intervals[0]?.start ??
    0;
  const hour = Math.floor(selected / 3_600_000);
  const minute = Math.floor(selected / 60_000) % 60;
  const second = Math.floor(selected / 1000) % 60;
  const milli = selected % 1000;
  const period = Math.floor(hour / 12);
  const current = intervals.find(
    (interval) => interval.minute === hour * 60 + minute,
  );
  const closest = (desired: number, choices: readonly Interval[]) =>
    choices.reduce<number | undefined>((best, { start, end }) => {
      const choice = Math.max(start, Math.min(end, desired));
      return best === undefined ||
        Math.abs(choice - desired) < Math.abs(best - desired)
        ? choice
        : best;
    }, undefined);
  const inHour = (nextHour: number) =>
    intervals.filter(({ minute }) => Math.floor(minute / 60) === nextHour);
  const inPeriod = (nextPeriod: number) =>
    intervals.filter(({ minute }) => Math.floor(minute / 720) === nextPeriod);
  const make = (
    key: "hours" | "minutes" | "seconds" | "milliseconds" | "period",
    selectedPart: number,
    values: number[],
    format: (part: number) => string,
    select: (part: number) => number | undefined,
  ) => ({
    key,
    values,
    selected: selectedPart,
    format,
    select: (part: number) => {
      const next = select(part);
      return next === undefined ? undefined : formatTimeValue(next, precision);
    },
  });
  const secondStart = (part: number) =>
    Math.floor(selected / 60_000) * 60_000 + part * 1000;
  return [
    make(
      "hours",
      hour,
      distinct(
        (hourCycle === 12 ? inPeriod(period) : intervals).map(({ minute }) =>
          Math.floor(minute / 60),
        ),
      ).sort((a, b) => a - b),
      hourCycle === 12
        ? (part) => String(part % 12 || 12)
        : (part) => pad(part),
      (part) =>
        closest(part * 3_600_000 + (selected % 3_600_000), inHour(part)),
    ),
    make(
      "minutes",
      minute,
      inHour(hour).map(({ minute }) => minute % 60),
      (part) => pad(part),
      (part) =>
        closest(
          hour * 3_600_000 + part * 60_000 + (selected % 60_000),
          intervals.filter(({ minute }) => minute === hour * 60 + part),
        ),
    ),
    ...(precision === "minute"
      ? []
      : [
          make(
            "seconds",
            second,
            Array.from({ length: 60 }, (_, part) => part).filter(
              (part) =>
                current &&
                secondStart(part) <= current.end &&
                secondStart(part) + 1000 - unit >= current.start,
            ),
            (part) => pad(part),
            (part) =>
              current
                ? closest(secondStart(part) + milli, [
                    {
                      ...current,
                      start: Math.max(current.start, secondStart(part)),
                      end: Math.min(
                        current.end,
                        secondStart(part) + 1000 - unit,
                      ),
                    },
                  ])
                : undefined,
          ),
        ]),
    ...(precision !== "millisecond"
      ? []
      : [
          make(
            "milliseconds",
            milli,
            Array.from({ length: 1000 }, (_, part) => part).filter(
              (part) =>
                current &&
                secondStart(second) + part >= current.start &&
                secondStart(second) + part <= current.end,
            ),
            (part) => pad(part, 3),
            (part) => secondStart(second) + part,
          ),
        ]),
    ...(hourCycle !== 12
      ? []
      : [
          make(
            "period",
            period,
            distinct(intervals.map(({ minute }) => Math.floor(minute / 720))),
            (part) => (part === 0 ? "AM" : "PM"),
            (part) =>
              closest(
                ((hour % 12) + part * 12) * 3_600_000 + (selected % 3_600_000),
                inPeriod(part),
              ),
          ),
        ]),
  ];
};
