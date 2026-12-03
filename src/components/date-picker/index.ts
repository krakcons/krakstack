import { DateTime, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  DatePickerPropsSchema,
  getDatePickerState,
  parseDateOnly,
  type DatePickerMessages,
  type DatePickerSharedProps,
} from "./schema";

const defaultMessages = {
  en: {
    label: "Date",
    open: "Open calendar",
    clear: "Clear date",
    invalid: "Enter a valid date as YYYY-MM-DD.",
    outOfRange: "Choose a date within the allowed range.",
    invalidRange: "The allowed date range is invalid.",
  },
  fr: {
    label: "Date",
    open: "Ouvrir le calendrier",
    clear: "Effacer la date",
    invalid: "Saisissez une date valide au format AAAA-MM-JJ.",
    outOfRange: "Choisissez une date dans la plage autorisée.",
    invalidRange: "La plage de dates autorisée est invalide.",
  },
};

export const getDatePickerMessages = (
  locale = "en",
  messages?: DatePickerSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const getDatePickerError = (
  state: ReturnType<typeof getDatePickerState>,
  copy: DatePickerMessages,
) =>
  state === "invalid"
    ? copy.invalid
    : state === "out-of-range"
      ? copy.outOfRange
      : state === "invalid-range"
        ? copy.invalidRange
        : undefined;

export const DatePickerMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Edited: { value: Schema.String },
  Picked: { value: Schema.String },
  MonthChanged: { month: Schema.DateTimeUtc },
}).annotate({ identifier: "DatePickerMessage" });
export const DatePickerEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "DatePickerEvents" });

export const datePickerOptions = {
  name: "DatePicker",
  props: DatePickerPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    month: Schema.NullOr(Schema.DateTimeUtc),
  }).annotate({ identifier: "DatePickerModel" }),
  message: DatePickerMessage,
  events: DatePickerEvents,
  restore: false,
} as const;

type Model = typeof datePickerOptions.model.Type;
type Message = typeof DatePickerMessage.Type;
type Event = typeof DatePickerEvents.Type;
const change = (
  $: Component.Update<Model, Message, Event, DatePickerSharedProps>,
  value: string,
  picked: boolean,
): Model | Component.Step<Model, Message, Event> =>
  $.props.disabled ||
  $.props.readOnly ||
  (picked && getDatePickerState({ ...$.props, value }) !== "valid")
    ? $.model
    : $.set(picked ? { open: false, month: null } : $.model).emit(
        DatePickerEvents.ValueChanged({ value }),
      );

export const datePickerBehaviours: {
  init: () => Model;
  update: (
    context: Component.Update<Model, Message, Event, DatePickerSharedProps>,
    message: Message,
  ) => Model | Component.Step<Model, Message, Event>;
} = {
  init: (): Model => ({ open: false, month: null }),
  update: Component.define(datePickerOptions).update({
    Opened: ($) => {
      if (
        $.props.disabled ||
        $.props.readOnly ||
        getDatePickerState($.props) === "invalid-range"
      )
        return $.model;
      const { value, min, max } = $.props;
      const fallback = new Date();
      fallback.setUTCHours(0, 0, 0, 0);
      const date =
        (getDatePickerState($.props) === "valid"
          ? parseDateOnly(value)
          : undefined) ??
        parseDateOnly(min ?? "") ??
        parseDateOnly(max ?? "") ??
        fallback;
      return { open: true, month: DateTime.makeUnsafe(date) };
    },
    Closed: () => ({ open: false, month: null }),
    Edited: ($, { value }) => change($, value, false),
    Picked: ($, { value }) => change($, value, true),
    MonthChanged: ($, { month }) => $.evolve({ month }),
  }),
};
