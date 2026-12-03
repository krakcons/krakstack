import { Effect, Option, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { CronExpressionParser } from "cron-parser";
import {
  CronExpressionEditorPropsSchema,
  formatCronDraft,
  type CronExpressionEditorSharedProps,
} from "./schema";

export const getCronPreview = (
  expression: string,
  timeZone: string,
  referenceTime: Date,
  count = 5,
): readonly Date[] | null => {
  if (
    expression.trim().split(/\s+/).length !== 5 ||
    !Number.isFinite(referenceTime.getTime()) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 20
  )
    return null;
  const result = Effect.runSync(
    Effect.option(
      Effect.try(() => {
        new Intl.DateTimeFormat("en", { timeZone }).format(referenceTime);
        const interval = CronExpressionParser.parse(expression, {
          currentDate: referenceTime,
          tz: timeZone,
        });
        return Array.from({ length: count }, () => interval.next().toDate());
      }),
    ),
  );
  return Option.getOrNull(result);
};

const defaultMessages = {
  en: {
    label: "Cron expression",
    help: "Minute · hour · day of month · month · day of week",
    next: "Next runs",
    error:
      "Complete all five fields. If the rule is complete, check the time zone, reference date and possible next runs.",
  },
  fr: {
    label: "Expression cron",
    help: "Minute · heure · jour du mois · mois · jour de la semaine",
    next: "Prochaines exécutions",
    error:
      "Complétez les cinq champs. Si la règle est complète, vérifiez le fuseau, la date et les prochaines exécutions possibles.",
  },
};

export const getCronMessages = (locale = "en") =>
  locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en;

export const formatCronRun = (
  date: Date,
  locale: string,
  timeZone: string,
  summary = false,
) =>
  new Intl.DateTimeFormat(locale, {
    timeZone,
    ...(summary
      ? {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short",
        }
      : { dateStyle: "medium", timeStyle: "long" }),
  }).format(date);

export const CronMessage = UiSchema.TaggedEnum({
  Blocked: {},
  Edited: { value: Schema.String, cursor: Schema.Int },
}).annotate({ identifier: "CronExpressionEditorMessage" });

export const CronEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "CronExpressionEditorEvents" });

export const cronExpressionEditorOptions = {
  name: "CronExpressionEditor",
  props: CronExpressionEditorPropsSchema,
  model: Schema.Null,
  message: CronMessage,
  events: CronEvents,
  restore: false,
} as const;

type Message = typeof CronMessage.Type;
type Event = typeof CronEvents.Type;
export const cronExpressionEditorBehaviours: {
  init: () => null;
  update: (
    context: Component.Update<
      null,
      Message,
      Event,
      CronExpressionEditorSharedProps
    >,
    message: Message,
  ) => null | Component.Step<null, Message, Event>;
} = {
  init: () => null,
  update: Component.define(cronExpressionEditorOptions).update({
    Blocked: () => null,
    Edited: (
      $: Component.Update<
        null,
        Message,
        Event,
        CronExpressionEditorSharedProps
      >,
      { value, cursor },
    ): null | Component.Step<null, Message, Event> => {
      const next = formatCronDraft(value, cursor);
      return next === null || $.props.disabled
        ? null
        : $.set(null).emit(CronEvents.ValueChanged({ value: next }));
    },
  }),
};
