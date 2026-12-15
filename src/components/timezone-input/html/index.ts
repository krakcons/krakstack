import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { VirtualizedCombobox } from "@/components/virtualized-combobox/html";
import { resolveTimezoneInputClasses } from "../classes";
import {
  getTimeZoneDetails,
  prettyZone,
  timezoneCatalog,
  timezoneDifference,
  timezoneSelectBehaviours,
  timezoneSelectMessages,
  timezoneSelectOptions,
  TimezoneSelectEvents as Events,
  TimezoneSelectMessage,
  updateTimezoneSelect,
} from "../index";
import { isTimeZoneId, isTimeZoneReferenceDate } from "../schema";

export {
  getTimeZoneDetails,
  getTimeZoneContinent,
  getTimeZones,
  type TimeZoneDetails,
  type TimezoneSelectMessages,
} from "../index";
export {
  TimeZoneIdSchema,
  TimeZoneContinentFilterSchema,
  isTimeZoneId,
} from "../schema";
export type {
  TimezoneSelectSharedProps as TimezoneInputProps,
  TimeZoneContinent,
  TimeZoneContinentFilter,
} from "../schema";

export const TimezoneInput = Html.component({
  ...timezoneSelectOptions,
  events: Events,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  init: timezoneSelectBehaviours.init,
  subscriptions: timezoneSelectBehaviours.subscriptions,
  update: ($, message) => {
    if (message._tag === "ValueRequested")
      return $.props.disabled
        ? $.model
        : $.set($.model).emit(Events.ValueChanged({ value: message.value }));
    return updateTimezoneSelect($.model, message);
  },
  view: (h, model) => {
    const timezoneInputClasses = resolveTimezoneInputClasses(h.props.classes);
    const p = h.props;
    const locale = p.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = timezoneSelectMessages(locale, p.messages);
    const id = h.id("zone");
    const validReference =
      !p.referenceTime || isTimeZoneReferenceDate(p.referenceTime);
    const timestamp = p.referenceTime
      ? validReference
        ? p.referenceTime.getTime()
        : null
      : model.timestamp;
    const baselineZone =
      p.comparisonTimeZone === undefined
        ? model.detected
        : p.comparisonTimeZone;
    const baseline =
      baselineZone && timestamp !== null
        ? getTimeZoneDetails({
            timeZone: baselineZone,
            at: new Date(timestamp),
            locale,
          })
        : undefined;
    const options = timezoneCatalog(
      p.value,
      baselineZone,
      p.continent,
      timestamp,
      locale,
    );
    const selected = options.find(({ value }) => value === p.value) ?? null;
    const invalid = p.value !== null && !isTimeZoneId(p.value);
    return h.div
      .attr("data-slot", "timezone-select")
      .class(p.className)
      .children(
        h.div.class("grid min-w-0 gap-3").children(
          h.label
            .attr("for", id)
            .class(timezoneInputClasses.label)
            .children(p.label ?? copy.label),
          VirtualizedCombobox(h, {
            props: {
              ariaLabel: p.label ?? copy.label,
              ariaInvalid: invalid,
              triggerId: id,
              ...(p.disabled === undefined ? {} : { disabled: p.disabled }),
              ...(p.contentClassName === undefined
                ? {}
                : { contentClassName: p.contentClassName }),
              items: options.map(({ value, label, data }) => ({
                value,
                label: data
                  ? `${label} · ${data.time} · ${data.date}${baseline ? ` · ${timezoneDifference(baseline, data, locale, copy)}` : ""}`
                  : label,
              })),
              value: selected,
              locale,
              searchValue: model.search,
              placeholder: copy.placeholder,
              emptyLabel: copy.empty,
              messages: {
                [locale]: { search: copy.search, clear: copy.clear },
              },
            },
            onEmit: (event) => {
              if (event._tag === "ValueChanged")
                return TimezoneSelectMessage.ValueRequested({
                  value: typeof event.value === "string" ? event.value : null,
                });
              if (event._tag === "SearchChanged")
                return TimezoneSelectMessage.SearchChanged({
                  search: event.searchValue,
                });
              return undefined;
            },
          }),
          p.name &&
            h.input
              .attrs({ type: "hidden", name: p.name })
              .disabled(p.disabled ?? false)
              .value(p.value ?? ""),
          invalid &&
            h.p
              .attr("role", "alert")
              .class(timezoneInputClasses.error)
              .children(copy.invalid),
          !validReference &&
            h.p
              .attr("role", "alert")
              .class(timezoneInputClasses.error)
              .children(copy.invalidReference),
          selected?.data &&
            h.dl
              .attr("data-slot", "timezone-details")
              .class(timezoneInputClasses.offset)
              .children(
                h.dt.class("text-muted-foreground").children(copy.selectedTime),
                h.dd
                  .class("wrap-anywhere")
                  .children(
                    `${selected.data.time} · ${selected.data.date} · ${selected.data.offset}${baseline ? ` · ${timezoneDifference(baseline, selected.data, locale, copy)}` : ""}`,
                  ),
              ),
          p.comparisonTimeZone !== null &&
            h.p
              .attr("data-slot", "timezone-comparison")
              .class("text-muted-foreground wrap-anywhere text-sm")
              .children(
                baseline
                  ? `${p.comparisonTimeZone === undefined ? copy.yourTime : copy.comparisonTime}: ${prettyZone(baseline.timeZone)} · ${baseline.time} · ${baseline.date} · ${baseline.offset}`
                  : copy.unavailable,
              ),
          Button(h, {
            variant: "outline",
            class: timezoneInputClasses.actions,
            props: {
              type: "button",
              disabled:
                p.disabled || !model.detected || !isTimeZoneId(model.detected),
            },
            onPress: TimezoneSelectMessage.ValueRequested({
              value: model.detected,
            }),
          }).children(copy.useLocal),
        ),
      );
  },
});
