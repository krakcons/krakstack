import { DateTime, Effect, Option, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import {
  DateInputPropsSchema,
  getDateInputState,
  parseDateOnlyUtc,
  type DateInputMessages,
  type DateInputSharedProps,
} from "./schema";

// Resolve the user's day first, then represent it at UTC midnight like any date-only value.
export const getDateInputToday = (timeZone?: string) =>
  DateTime.now.pipe(
    Effect.map((now) => {
      const zone = Option.getOrElse(
        timeZone === undefined ? Option.none() : DateTime.zoneMakeNamed(timeZone),
        DateTime.zoneMakeLocal,
      );
      return DateTime.removeTime(DateTime.setZone(now, zone));
    }),
  );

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
  TodayResolved: { today: Schema.DateTimeUtc },
  Edited: { value: Schema.String },
  Picked: { value: Schema.String },
  MonthChanged: { month: Schema.DateTimeUtc },
}).annotate({ identifier: "DateInputMessage" });
export const DateInputEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "DateInputEvents" });

const ResolveToday = Command.make(
  "date-input/ResolveToday",
  { args: { timeZone: Schema.optional(Schema.String) }, mode: "switch" },
  ({ timeZone }) =>
    getDateInputToday(timeZone).pipe(
      Effect.map((today) => DateInputMessage.TodayResolved({ today })),
    ),
);

export const dateInputOptions = {
  name: "DateInput",
  props: DateInputPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    month: Schema.NullOr(Schema.DateTimeUtc),
    today: Schema.NullOr(Schema.DateTimeUtc),
  }).annotate({ identifier: "DateInputModel" }),
  message: DateInputMessage,
  events: DateInputEvents,
  restore: false,
} as const;

type Model = typeof dateInputOptions.model.Type;
type Message = typeof DateInputMessage.Type;
type Event = typeof DateInputEvents.Type;
const closed: Model = { open: false, month: null, today: null };
const change = (
  $: Component.Update<Model, Message, Event, DateInputSharedProps>,
  value: string,
  picked: boolean,
): Model | Component.Step<Model, Message, Event> =>
  $.props.disabled ||
  $.props.readOnly ||
  (picked && getDateInputState({ ...$.props, value }) !== "valid")
    ? $.model
    : $.set(picked ? closed : $.model).emit(
        DateInputEvents.ValueChanged({ value }),
      );

export const dateInputBehaviours: {
  init: () => Model;
  update: (
    context: Component.Update<Model, Message, Event, DateInputSharedProps>,
    message: Message,
  ) => Model | Component.Step<Model, Message, Event>;
} = {
  init: (): Model => closed,
  update: Component.define(dateInputOptions).update({
    Opened: ($) => {
      if (
        $.props.disabled ||
        $.props.readOnly ||
        getDateInputState($.props) === "invalid-range"
      )
        return $.model;
      return $.set({ ...closed, open: true }).run(
        ResolveToday.make({ timeZone: $.props.timeZone }),
      );
    },
    TodayResolved: ($, { today }) => {
      if (!$.model.open) return $.model;
      const { value, min, max } = $.props;
      const month =
        (getDateInputState($.props) === "valid"
          ? parseDateOnlyUtc(value)
          : undefined) ??
        parseDateOnlyUtc(min ?? "") ??
        parseDateOnlyUtc(max ?? "") ??
        today;
      return $.evolve({ month, today });
    },
    Closed: () => closed,
    Edited: ($, { value }) => change($, value, false),
    Picked: ($, { value }) => change($, value, true),
    MonthChanged: ($, { month }) => $.evolve({ month }),
  }),
};
