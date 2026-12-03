import { DateTime, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  DateInputPropsSchema,
  getDateInputState,
  parseDateOnly,
  type DateInputMessages,
  type DateInputSharedProps,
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

export const getDateInputMessages = (
  locale = "en",
  messages?: DateInputSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const getDateInputError = (
  state: ReturnType<typeof getDateInputState>,
  copy: DateInputMessages,
) =>
  state === "invalid"
    ? copy.invalid
    : state === "out-of-range"
      ? copy.outOfRange
      : state === "invalid-range"
        ? copy.invalidRange
        : undefined;

export const DateInputMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Edited: { value: Schema.String },
  Picked: { value: Schema.String },
  MonthChanged: { month: Schema.DateTimeUtc },
}).annotate({ identifier: "DateInputMessage" });
export const DateInputEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "DateInputEvents" });

export const dateInputOptions = {
  name: "DateInput",
  props: DateInputPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    month: Schema.NullOr(Schema.DateTimeUtc),
  }).annotate({ identifier: "DateInputModel" }),
  message: DateInputMessage,
  events: DateInputEvents,
  restore: false,
} as const;

type Model = typeof dateInputOptions.model.Type;
type Message = typeof DateInputMessage.Type;
type Event = typeof DateInputEvents.Type;
const change = (
  $: Component.Update<Model, Message, Event, DateInputSharedProps>,
  value: string,
  picked: boolean,
): Model | Component.Step<Model, Message, Event> =>
  $.props.disabled ||
  $.props.readOnly ||
  (picked && getDateInputState({ ...$.props, value }) !== "valid")
    ? $.model
    : $.set(picked ? { open: false, month: null } : $.model).emit(
        DateInputEvents.ValueChanged({ value }),
      );

export const dateInputBehaviours: {
  init: () => Model;
  update: (
    context: Component.Update<Model, Message, Event, DateInputSharedProps>,
    message: Message,
  ) => Model | Component.Step<Model, Message, Event>;
} = {
  init: (): Model => ({ open: false, month: null }),
  update: Component.define(dateInputOptions).update({
    Opened: ($) => {
      if (
        $.props.disabled ||
        $.props.readOnly ||
        getDateInputState($.props) === "invalid-range"
      )
        return $.model;
      const { value, min, max } = $.props;
      const fallback = new Date();
      fallback.setUTCHours(0, 0, 0, 0);
      const date =
        (getDateInputState($.props) === "valid"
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
