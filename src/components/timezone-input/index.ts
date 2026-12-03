import { Effect, Schema, Stream } from "effect";
import { Component, Subscription, UiSchema } from "effect/ui";
import {
  isTimeZoneId,
  isTimeZoneReferenceDate,
  TimezoneSelectPropsSchema,
  type TimezoneSelectSharedProps,
  type TimeZoneContinent,
} from "./schema";

export type TimeZoneDetails = {
  timeZone: string;
  name: string;
  offset: string;
  offsetMinutes: number;
  time: string;
  date: string;
};
export const defaultMessages = {
  en: {
    label: "Time zone",
    placeholder: "Select a time zone",
    search: "Search city, time zone or UTC offset…",
    empty: "No matching time zones.",
    clear: "Clear time zone",
    yourTime: "Your time",
    comparisonTime: "Comparison time",
    selectedTime: "Selected time",
    useLocal: "Use my time zone",
    unavailable: "Time comparison unavailable.",
    invalid: "This time zone is not supported. Choose another time zone.",
    invalidReference:
      "The reference date is invalid. Local times are unavailable.",
    same: "Same time",
    ahead: (duration: string) => `${duration} ahead`,
    behind: (duration: string) => `${duration} behind`,
  },
  fr: {
    label: "Fuseau horaire",
    placeholder: "Choisir un fuseau horaire",
    search: "Rechercher une ville, un fuseau ou un décalage UTC…",
    empty: "Aucun fuseau horaire correspondant.",
    clear: "Effacer le fuseau horaire",
    yourTime: "Votre heure",
    comparisonTime: "Heure de comparaison",
    selectedTime: "Heure sélectionnée",
    useLocal: "Utiliser mon fuseau horaire",
    unavailable: "Comparaison des heures indisponible.",
    invalid: "Ce fuseau n’est pas pris en charge. Choisissez un autre fuseau.",
    invalidReference:
      "La date de référence est invalide. Les heures locales sont indisponibles.",
    same: "Même heure",
    ahead: (duration: string) => `${duration} d’avance`,
    behind: (duration: string) => `${duration} de retard`,
  },
};

// America/* spans two continents. Keep South American locations separate from
// North America (which includes Central America, Greenland and the Caribbean).
const southAmericanLocations = new Set([
  "Araguaina",
  "Asuncion",
  "Bahia",
  "Belem",
  "Boa_Vista",
  "Bogota",
  "Buenos_Aires",
  "Campo_Grande",
  "Caracas",
  "Catamarca",
  "Cayenne",
  "Cordoba",
  "Coyhaique",
  "Cuiaba",
  "Eirunepe",
  "Fortaleza",
  "Guayaquil",
  "Guyana",
  "Jujuy",
  "La_Paz",
  "Lima",
  "Maceio",
  "Manaus",
  "Mendoza",
  "Montevideo",
  "Noronha",
  "Paramaribo",
  "Porto_Acre",
  "Porto_Velho",
  "Punta_Arenas",
  "Recife",
  "Rio_Branco",
  "Rosario",
  "Santarem",
  "Santiago",
  "Sao_Paulo",
]);

const continentForLocation = (zone: string): TimeZoneContinent | null => {
  const [region, location = ""] = zone.split("/");
  switch (region) {
    // Recent Intl runtimes may preserve legacy aliases in resolvedOptions().
    case "US":
      return location === "Hawaii" || location === "Samoa"
        ? "oceania"
        : "north-america";
    case "Canada":
    case "Mexico":
    case "Cuba":
    case "Jamaica":
    case "Navajo":
      return "north-america";
    case "Brazil":
    case "Chile":
      return "south-america";
    case "GB":
    case "GB-Eire":
    case "Eire":
    case "Iceland":
    case "Poland":
    case "Portugal":
    case "W-SU":
      return "europe";
    case "Egypt":
    case "Libya":
      return "africa";
    case "Hongkong":
    case "Iran":
    case "Israel":
    case "Japan":
    case "PRC":
    case "ROC":
    case "ROK":
    case "Singapore":
    case "Turkey":
      return "asia";
    case "NZ":
    case "NZ-CHAT":
    case "W-Samoa":
      return "oceania";
    case "America":
      return location === "Argentina" || southAmericanLocations.has(location)
        ? "south-america"
        : "north-america";
    case "Europe":
    case "Arctic":
      return "europe";
    case "Africa":
      return "africa";
    case "Asia":
      return "asia";
    case "Australia":
      return "oceania";
    case "Antarctica":
      return "antarctica";
    case "Pacific":
      return location === "Easter" || location === "Galapagos"
        ? "south-america"
        : "oceania";
    case "Atlantic":
      if (location === "Bermuda") return "north-america";
      if (["Canary", "Cape_Verde", "St_Helena"].includes(location))
        return "africa";
      if (["South_Georgia", "Stanley"].includes(location))
        return "south-america";
      if (
        ["Azores", "Faeroe", "Faroe", "Madeira", "Reykjavik"].includes(location)
      )
        return "europe";
      return null;
    case "Indian":
      if (["Chagos", "Maldives"].includes(location)) return "asia";
      if (["Christmas", "Cocos"].includes(location)) return "oceania";
      if (location === "Kerguelen") return "antarctica";
      if (
        [
          "Antananarivo",
          "Comoro",
          "Mahe",
          "Mauritius",
          "Mayotte",
          "Reunion",
        ].includes(location)
      )
        return "africa";
      return null;
    default:
      return null;
  }
};

/** Location-based continent groups. UTC and fixed-offset zones belong to All. */
export const getTimeZoneContinent = (
  timeZone: string,
): TimeZoneContinent | null => {
  if (!isTimeZoneId(timeZone)) return null;
  return (
    continentForLocation(timeZone) ??
    continentForLocation(
      new Intl.DateTimeFormat("en", { timeZone }).resolvedOptions().timeZone,
    )
  );
};

/** Primary runtime IANA zones, UTC and supported fixed-offset Etc zones; no duplicate alias catalog. */
export const getTimeZones = (additional: readonly string[] = []) =>
  [
    ...new Set([
      "UTC",
      ...Intl.supportedValuesOf("timeZone"),
      ...Array.from(
        { length: 27 },
        (_, index) => `Etc/GMT${index - 14 >= 0 ? "+" : ""}${index - 14}`,
      ).filter(isTimeZoneId),
      ...additional.filter(isTimeZoneId),
    ]),
  ].sort();

/** The browser supplies these parts; no locale-dependent date-string parsing. */
export const getTimeZoneDetails = ({
  timeZone,
  at,
  locale = "en",
}: {
  timeZone: string;
  at: Date;
  locale?: string;
}): TimeZoneDetails | undefined => {
  if (!isTimeZoneId(timeZone) || !isTimeZoneReferenceDate(at)) return undefined;
  const offsetParts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "longOffset",
  }).formatToParts(at);
  const offset = (
    offsetParts.find((part) => part.type === "timeZoneName")?.value ?? "GMT"
  ).replace("GMT", "UTC");
  const civil = new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const number = (type: Intl.DateTimeFormatPartTypes) =>
    Number(civil.find((part) => part.type === type)?.value);
  const offsetMinutes =
    (Date.UTC(
      number("year"),
      number("month") - 1,
      number("day"),
      number("hour"),
      number("minute"),
      number("second"),
    ) -
      Math.floor(at.getTime() / 1000) * 1000) /
    60_000;
  const named = new Intl.DateTimeFormat(locale, {
    timeZone,
    timeZoneName: "long",
  }).formatToParts(at);
  return {
    timeZone,
    name: named.find((part) => part.type === "timeZoneName")?.value ?? timeZone,
    offset,
    offsetMinutes,
    time: new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
    }).format(at),
    date: new Intl.DateTimeFormat(locale, {
      timeZone,
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(at),
  };
};

export type TimezoneSelectMessages = typeof defaultMessages.en;
export const timezoneSelectMessages = (
  locale: string,
  messages?: TimezoneSelectSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});
export const browserTimeZone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || null;
export const currentMinute = () => Math.floor(Date.now() / 60_000) * 60_000;
export const prettyZone = (value: string) => value.replaceAll("_", " ");
export const timezoneCatalog = (
  value: string | null,
  baselineZone: string | null,
  continent: TimezoneSelectSharedProps["continent"],
  timestamp: number | null,
  locale: string,
) =>
  getTimeZones([
    ...(value ? [value] : []),
    ...(baselineZone ? [baselineZone] : []),
  ])
    .filter(
      (timeZone) =>
        continent === "all" ||
        timeZone === value ||
        getTimeZoneContinent(timeZone) === (continent ?? "north-america"),
    )
    .map((timeZone) => {
      const data =
        timestamp !== null
          ? getTimeZoneDetails({ timeZone, at: new Date(timestamp), locale })
          : undefined;
      return {
        value: timeZone,
        label: `${prettyZone(timeZone)}${data ? ` · ${data.offset} · ${data.name}` : ""}`,
        data,
      };
    });
export const timezoneDifference = (
  baseline: TimeZoneDetails,
  info: TimeZoneDetails,
  locale: string,
  copy: TimezoneSelectMessages,
) => {
  const minutes = info.offsetMinutes - baseline.offsetMinutes;
  if (minutes === 0) return copy.same;
  const duration = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "hour",
    unitDisplay: "short",
    maximumFractionDigits: 2,
  }).format(Math.abs(minutes) / 60);
  return minutes > 0 ? copy.ahead(duration) : copy.behind(duration);
};
export const TimezoneSelectMessage = UiSchema.TaggedEnum({
  Ticked: { timestamp: Schema.Int, detected: Schema.NullOr(Schema.String) },
  SearchChanged: { search: Schema.String },
  ValueRequested: { value: Schema.NullOr(Schema.String) },
}).annotate({ identifier: "TimezoneSelectMessage" });
export const TimezoneSelectEvents = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.NullOr(Schema.String) },
}).annotate({ identifier: "TimezoneSelectEvents" });
export const timezoneSelectOptions = {
  name: "TimezoneSelect",
  props: TimezoneSelectPropsSchema,
  model: Schema.Struct({
    timestamp: Schema.NullOr(Schema.Int),
    detected: Schema.NullOr(Schema.String),
    search: Schema.String,
  }).annotate({ identifier: "TimezoneSelectModel" }),
  message: TimezoneSelectMessage,
  restore: false,
} as const;
type Model = typeof timezoneSelectOptions.model.Type;
export const updateTimezoneSelect = (
  model: Model,
  message: typeof TimezoneSelectMessage.Type,
): Model => {
  switch (message._tag) {
    case "Ticked":
      return message.timestamp === model.timestamp &&
        message.detected === model.detected
        ? model
        : {
            ...model,
            timestamp: message.timestamp,
            detected: message.detected,
          };
    case "SearchChanged":
      return { ...model, search: prettyZone(message.search) };
    case "ValueRequested":
      return model;
  }
};
const update: (
  context: Component.Update<
    typeof timezoneSelectOptions.model.Type,
    typeof TimezoneSelectMessage.Type,
    never,
    typeof timezoneSelectOptions.props.Type
  >,
  message: typeof TimezoneSelectMessage.Type,
) => typeof timezoneSelectOptions.model.Type = Component.define(
  timezoneSelectOptions,
).update({
  Ticked: ($, event) => updateTimezoneSelect($.model, event),
  SearchChanged: ($, event) => updateTimezoneSelect($.model, event),
  ValueRequested: ($) => $.model,
});

export const timezoneSelectBehaviours = {
  init: () => ({ timestamp: null, detected: null, search: "" }),
  update,
  subscriptions: ({ props }: { props: TimezoneSelectSharedProps }) => {
    const tick = Effect.sync(() =>
      TimezoneSelectMessage.Ticked({
        timestamp: currentMinute(),
        detected: browserTimeZone(),
      }),
    );
    return [
      Subscription.make("timezone-clock", !!props.referenceTime, (fixed) =>
        fixed
          ? Stream.fromEffect(tick)
          : Stream.fromEffect(tick).pipe(
              Stream.concat(
                Stream.fromEffect(tick.pipe(Effect.delay("15 seconds"))).pipe(
                  Stream.forever,
                ),
              ),
            ),
      ),
    ];
  },
};
