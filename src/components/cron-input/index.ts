import { Cron, Iterable, Result, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  CronInputPropsSchema,
  formatCronDraft,
  type CronInputSharedProps,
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
  const cron = Result.getOrNull(Cron.parse(expression, timeZone));
  if (!cron) return null;
  // A syntactically valid expression can still have no next run (e.g. Feb 31).
  return Result.getOrNull(
    Result.try(() => {
      // The same zone must also be usable by the browser's preview formatter.
      new Intl.DateTimeFormat("en", { timeZone });
      return Array.from(
        Iterable.take(Cron.sequence(cron, referenceTime), count),
      );
    }),
  );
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
}).annotate({ identifier: "CronInputMessage" });

export const CronEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "CronInputEvents" });

export const cronInputOptions = {
  name: "CronInput",
  props: CronInputPropsSchema,
  model: Schema.Null,
  message: CronMessage,
  events: CronEvents,
  restore: false,
} as const;

type Message = typeof CronMessage.Type;
type Event = typeof CronEvents.Type;
export const cronInputBehaviours: {
  init: () => null;
  update: (
    context: Component.Update<null, Message, Event, CronInputSharedProps>,
    message: Message,
  ) => null | Component.Step<null, Message, Event>;
} = {
  init: () => null,
  update: Component.define(cronInputOptions).update({
    Blocked: () => null,
    Edited: (
      $: Component.Update<null, Message, Event, CronInputSharedProps>,
      { value, cursor },
    ): null | Component.Step<null, Message, Event> => {
      const next = formatCronDraft(value, cursor);
      return next === null || $.props.disabled
        ? null
        : $.set(null).emit(CronEvents.ValueChanged({ value: next }));
    },
  }),
};
