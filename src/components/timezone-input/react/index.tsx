import { useId, useMemo, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { VirtualizedCombobox } from "@/components/ui/virtualized-combobox";
import { resolveTimezoneInputClasses } from "../classes";
import { isTimeZoneId, isTimeZoneReferenceDate } from "../schema";
export {
  TimeZoneIdSchema,
  TimeZoneContinentFilterSchema,
  isTimeZoneId,
} from "../schema";
export type { TimeZoneContinent, TimeZoneContinentFilter } from "../schema";

import { Component, View } from "effect/ui";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  browserTimeZone,
  currentMinute,
  getTimeZoneDetails,
  prettyZone,
  timezoneCatalog,
  timezoneDifference,
  timezoneSelectBehaviours,
  timezoneSelectMessages,
  timezoneSelectOptions,
  TimezoneSelectMessage,
} from "../index";
import type { TimezoneSelectSharedProps } from "../schema";
export {
  getTimeZoneDetails,
  getTimeZoneContinent,
  getTimeZones,
  type TimeZoneDetails,
  type TimezoneSelectMessages,
} from "../index";
export type TimezoneInputProps = TimezoneSelectSharedProps & {
  onValueChange: (timeZone: string | null) => void;
};
const TimezoneSelectModel = Component.define(timezoneSelectOptions).make({
  init: timezoneSelectBehaviours.init,
  update: timezoneSelectBehaviours.update,
  view: () => View.text(""),
});
const subscribeClock = (notify: () => void) => {
  const timer = setInterval(notify, 15_000);
  return () => clearInterval(timer);
};
const noSubscription = () => () => {};
const noTime = () => null;

/** Adds time-zone semantics to the existing combobox; owns no generic picker behavior. */
export const TimezoneInput = ({
  classes: classOverrides,
  value,
  onValueChange,
  label,
  continent = "north-america",
  comparisonTimeZone,
  referenceTime,
  name,
  disabled,
  className,
  contentClassName,
  locale: override,
  messages,
}: TimezoneInputProps) => {
  const timezoneInputClasses = resolveTimezoneInputClasses(classOverrides);
  const locale = useKrakstackLocale(override);
  const copy = timezoneSelectMessages(locale, messages);
  const id = useId();
  const {
    model: { search },
    send,
  } = React.useView(TimezoneSelectModel, { value, referenceTime });
  const detected = useSyncExternalStore(
    noSubscription,
    browserTimeZone,
    noTime,
  );
  const clock = useSyncExternalStore(
    referenceTime ? noSubscription : subscribeClock,
    currentMinute,
    noTime,
  );
  const referenceValid =
    !referenceTime || isTimeZoneReferenceDate(referenceTime);
  const timestamp = referenceTime
    ? referenceValid
      ? referenceTime.getTime()
      : null
    : clock;
  const baselineZone =
    comparisonTimeZone === undefined ? detected : comparisonTimeZone;
  const baseline = useMemo(
    () =>
      baselineZone && timestamp !== null
        ? getTimeZoneDetails({
            timeZone: baselineZone,
            at: new Date(timestamp),
            locale,
          })
        : undefined,
    [baselineZone, timestamp, locale],
  );
  const items = useMemo(
    () => timezoneCatalog(value, baselineZone, continent, timestamp, locale),
    [value, baselineZone, continent, timestamp, locale],
  );
  const selected = items.find((item) => item.value === value) ?? null;
  const invalid = value !== null && !isTimeZoneId(value);
  const difference = (info: import("../index").TimeZoneDetails) =>
    baseline ? timezoneDifference(baseline, info, locale, copy) : null;
  return (
    <div data-slot="timezone-select" className={className}>
      <div className="grid min-w-0 grid-cols-1 gap-3">
        <label htmlFor={id} className={timezoneInputClasses.label}>
          {label ?? copy.label}
        </label>
        <VirtualizedCombobox<import("../index").TimeZoneDetails>
          ariaLabel={label ?? copy.label}
          ariaInvalid={invalid}
          triggerId={id}
          // Let the existing virtualizer measure wrapped, multiline options
          // instead of fixing their boxes to its single-line height estimate.
          contentClassName={cn("[&_[role=option]]:h-auto!", contentClassName)}
          disabled={disabled}
          locale={locale}
          value={selected}
          onValueChange={(item) => onValueChange(item?.value ?? null)}
          items={items}
          placeholder={copy.placeholder}
          emptyLabel={copy.empty}
          searchValue={search}
          onSearchValueChange={(value) =>
            send(TimezoneSelectMessage.SearchChanged({ search: value }))
          }
          messages={{ [locale]: { search: copy.search, clear: copy.clear } }}
          renderItem={(item) => (
            <span className="grid min-w-0 flex-1 gap-0.5 py-1 text-left">
              <span className="font-medium wrap-anywhere">
                {prettyZone(item.value)}
              </span>
              {item.data && (
                <>
                  <span className="text-muted-foreground text-xs wrap-anywhere">
                    {item.data.name} · {item.data.offset}
                  </span>
                  <span className="text-xs wrap-anywhere">
                    {item.data.time} · {item.data.date}
                    {baseline ? ` · ${difference(item.data)}` : ""}
                  </span>
                </>
              )}
            </span>
          )}
        />
        {name && (
          <input
            type="hidden"
            name={name}
            value={value ?? ""}
            disabled={disabled}
          />
        )}
        {invalid && (
          <p role="alert" className={timezoneInputClasses.error}>
            {copy.invalid}
          </p>
        )}
        {!referenceValid && (
          <p role="alert" className={timezoneInputClasses.error}>
            {copy.invalidReference}
          </p>
        )}
        {selected?.data && (
          <dl
            data-slot="timezone-details"
            className={timezoneInputClasses.offset}
          >
            <dt className="text-muted-foreground">{copy.selectedTime}</dt>
            <dd className="wrap-anywhere">
              {selected.data.time} · {selected.data.date} ·{" "}
              {selected.data.offset}
              {baseline ? ` · ${difference(selected.data)}` : ""}
            </dd>
          </dl>
        )}
        {comparisonTimeZone !== null && (
          <div data-slot="timezone-comparison" className="grid gap-2 text-sm">
            {baseline ? (
              <p className="text-muted-foreground wrap-anywhere">
                {comparisonTimeZone === undefined
                  ? copy.yourTime
                  : copy.comparisonTime}
                : {prettyZone(baseline.timeZone)} · {baseline.time} ·{" "}
                {baseline.date} · {baseline.offset}
              </p>
            ) : (
              <p className="text-muted-foreground">{copy.unavailable}</p>
            )}
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          className={timezoneInputClasses.actions}
          disabled={disabled || !detected || !isTimeZoneId(detected)}
          onClick={() => {
            if (detected) onValueChange(detected);
          }}
        >
          {copy.useLocal}
        </Button>
      </div>
    </div>
  );
};
