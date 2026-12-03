import { DateTime, Effect, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Calendar, Popover } from "effect/ui/kit";
import { CalendarDays } from "lucide";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  CalendarGrid,
  CalendarHeader,
  CalendarRoot,
} from "@/components/effectcn/calendar";
import { Input, InputGroup } from "@/components/effectcn/input";
import {
  PopoverPopup,
  PopoverPositioner,
  PopoverTitle,
} from "@/components/effectcn/popover";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { X, createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { datePickerActionClassName } from "./classes";
import {
  DatePickerMessage,
  datePickerBehaviours,
  datePickerOptions,
  getDatePickerError,
  getDatePickerMessages,
} from "./index";
import { getDatePickerState, parseDateOnly } from "./schema";

export { DateOnlySchema, getDatePickerState, parseDateOnly } from "./schema";
export type {
  DatePickerSharedProps as DatePickerProps,
  DatePickerMessages,
} from "./schema";

const CalendarIcon = createLucideIcon(CalendarDays);
const ApplyDateValidity = Mount.make(
  "ApplyDateValidity",
  { args: { error: Schema.String } },
  (input: HTMLInputElement, _, changes) =>
    changes.pipe(
      Stream.runForEach(({ error }) =>
        Effect.sync(() => input.setCustomValidity(error)),
      ),
      Effect.as(Component.noop),
    ),
);
const toUtc = (value: string | undefined) => {
  const date = parseDateOnly(value ?? "");
  return date ? DateTime.makeUnsafe(date) : undefined;
};

export const DatePicker = Html.component({
  ...datePickerOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...datePickerBehaviours,
  view: (h, { open, month }) => {
    const p = h.props;
    const locale = p.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = getDatePickerMessages(locale, p.messages);
    const state = getDatePickerState(p);
    const error = getDatePickerError(state, copy);
    const locked = Boolean(p.disabled || p.readOnly);
    const triggerDisabled = locked || state === "invalid-range";
    const actionsClass = cn(datePickerActionClassName, p.actionClassName);
    const describedBy =
      [p.description && h.id("description"), error && h.id("error")]
        .filter(Boolean)
        .join(" ") || undefined;
    return h.div
      .class(cn("grid min-w-0 gap-2", p.className))
      .attrs({ "data-slot": "date-picker", "data-state": state })
      .children(
        h.label
          .attr("for", h.id("input"))
          .class("text-sm font-medium")
          .children(p.label ?? copy.label),
        // Kit DatePicker localizes the typed format. This field promises an
        // ISO date-only draft in every locale, so compose Input and Calendar.
        InputGroup(h, {
          class:
            "min-w-0 gap-1 pe-1 has-[input[readonly]]:bg-muted [&>input[data-disabled]]:opacity-100",
        })
          .attrs({ role: "group", "data-slot": "date-picker-controls" })
          .children(
            Input(h, {
              props: { value: p.value, disabled: p.disabled },
              class: cn("min-w-0 flex-1 tabular-nums", p.inputClassName),
              onUpdate: ({ value }) => DatePickerMessage.Edited({ value }),
            })
              .id(h.id("input"))
              .attrs({
                name: p.name,
                required: p.required ? "" : undefined,
                readonly: p.readOnly ? "" : undefined,
                spellcheck: "false",
                autocomplete: "off",
                placeholder: locale.startsWith("fr")
                  ? "AAAA-MM-JJ"
                  : "YYYY-MM-DD",
                "aria-invalid": error ? "true" : "false",
                "aria-describedby": describedBy,
              })
              .onMount(ApplyDateValidity({ error: error ?? "" })),
            p.clearable !== false &&
              p.value !== "" &&
              Button(h, {
                variant: "ghost",
                size: "icon-sm",
                class: actionsClass,
                props: { type: "button", disabled: locked },
                onPress: DatePickerMessage.Edited({ value: "" }),
              })
                .attr("aria-label", copy.clear)
                .children(X(h)),
            Popover(h, {
              props: {
                open: open && !triggerDisabled,
                align: "end",
                sideOffset: 4,
              },
              onEmit: {
                RequestedOpen: () => DatePickerMessage.Opened(),
                RequestedClose: () => DatePickerMessage.Closed(),
                Settled: ({ open }) =>
                  open ? undefined : DatePickerMessage.Closed(),
              },
              view: (popover) => {
                const portal = popover.portal(h.div);
                return h.div.class("contents").children(
                  popover
                    .trigger({
                      element: h.button
                        .class(
                          buttonVariants({
                            variant: "ghost",
                            size: "icon-sm",
                            class: actionsClass,
                          }),
                        )
                        .attr("aria-label", copy.open),
                      disabled: triggerDisabled,
                    })
                    .children(CalendarIcon(h)),
                  portal &&
                    portal.children(
                      PopoverPositioner(h, popover).children(
                        PopoverPopup(h, popover, {
                          size: "auto",
                          class: cn(
                            "max-w-[calc(100vw-2rem)] p-3",
                            p.contentClassName,
                          ),
                        }).children(
                          PopoverTitle(h, popover, {
                            class: "sr-only",
                          }).children(p.label ?? copy.label),
                          month &&
                            Calendar(h, {
                              props: {
                                month,
                                value:
                                  state === "valid"
                                    ? (toUtc(p.value) ?? null)
                                    : null,
                                min: toUtc(p.min),
                                max: toUtc(p.max),
                                locale,
                                today: DateTime.makeUnsafe(new Date()),
                              },
                              onEmit: {
                                Picked: ({ date }) =>
                                  DatePickerMessage.Picked({
                                    value: DateTime.formatIso(date).slice(
                                      0,
                                      10,
                                    ),
                                  }),
                                RequestedMonth: ({ month }) =>
                                  DatePickerMessage.MonthChanged({ month }),
                              },
                              view: (calendar) =>
                                CalendarRoot(h, calendar, {
                                  variant: "ghost",
                                  class: p.calendarClassName,
                                }).children(
                                  calendar.months.map((grid) =>
                                    h.section
                                      .key(grid.title)
                                      .children(
                                        CalendarHeader(h, calendar, grid),
                                        CalendarGrid(h, calendar, grid),
                                      ),
                                  ),
                                ),
                            }),
                        ),
                      ),
                    ),
                );
              },
            }),
          ),
        p.description &&
          h.p
            .id(h.id("description"))
            .class("text-muted-foreground text-xs")
            .children(p.description),
        error &&
          h.p
            .id(h.id("error"))
            .attr("role", "status")
            .class("text-destructive text-sm")
            .children(error),
      );
  },
});
