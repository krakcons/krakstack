import { DateTime, Effect, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Calendar, Popover } from "effect/ui/kit";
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
import { CalendarDays as CalendarIcon, X } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveDateInputClasses } from "../classes";
import {
  DateInputMessage,
  dateInputBehaviours,
  dateInputOptions,
  getDateInputError,
  getDateInputMessages,
} from "../index";
import { getDateInputState, parseDateOnlyUtc } from "../schema";

export { DateOnlySchema, getDateInputState, parseDateOnly } from "../schema";
export type {
  DateInputSharedProps as DateInputProps,
  DateInputMessages,
} from "../schema";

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
const FocusCalendarDay = Mount.make(
  "DateInput/FocusCalendarDay",
  { args: {} },
  (calendar: HTMLElement) =>
    Effect.callback<void>((resume) => {
      // Wait for the popover to finish handing off focus as it enters the top layer.
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          calendar
            .querySelector<HTMLButtonElement>(
              '[role="grid"] button[tabindex="0"]',
            )
            ?.focus({ preventScroll: true });
          resume(Effect.void);
        });
      });
      return Effect.sync(() => cancelAnimationFrame(frame));
    }).pipe(Effect.as(Component.noop)),
);

export const DateInput = Html.component({
  ...dateInputOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...dateInputBehaviours,
  view: (h, { open, month, today }) => {
    const dateInputClasses = resolveDateInputClasses(h.props.classes);
    const p = h.props;
    const locale = p.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = getDateInputMessages(locale, p.messages);
    const state = getDateInputState(p);
    const error = getDateInputError(state, copy);
    const locked = Boolean(p.disabled || p.readOnly);
    const triggerDisabled = locked || state === "invalid-range";
    const actionsClass = cn(dateInputClasses.actions, p.actionClassName);
    const describedBy =
      [p.description && h.id("description"), error && h.id("error")]
        .filter(Boolean)
        .join(" ") || undefined;
    return h.div
      .class(cn(dateInputClasses.root, p.className))
      .attrs({ "data-slot": "date-input", "data-state": state })
      .children(
        h.label
          .attr("for", h.id("input"))
          .class(dateInputClasses.label)
          .children(p.label ?? copy.label),
        // Kit DatePicker localizes the typed format. This field promises an
        // ISO date-only draft in every locale, so compose Input and Calendar.
        InputGroup(h, {
          class:
            "min-w-0 gap-1 pe-1 has-[input[readonly]]:bg-muted [&>input[data-disabled]]:opacity-100",
        })
          .attrs({ role: "group", "data-slot": "date-input-controls" })
          .children(
            Input(h, {
              props: { value: p.value, disabled: p.disabled },
              class: cn(dateInputClasses.dateText, p.inputClassName),
              onUpdate: ({ value }) => DateInputMessage.Edited({ value }),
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
                onPress: DateInputMessage.Edited({ value: "" }),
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
                RequestedOpen: () => DateInputMessage.Opened(),
                RequestedClose: () => DateInputMessage.Closed(),
                Settled: ({ open }) =>
                  open ? undefined : DateInputMessage.Closed(),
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
                            today &&
                            Calendar(h, {
                              props: {
                                month,
                                value:
                                  state === "valid"
                                    ? (parseDateOnlyUtc(p.value) ?? null)
                                    : null,
                                min: parseDateOnlyUtc(p.min ?? ""),
                                max: parseDateOnlyUtc(p.max ?? ""),
                                locale,
                                today,
                              },
                              onEmit: {
                                Picked: ({ date }) =>
                                  DateInputMessage.Picked({
                                    value: DateTime.formatIso(date).slice(
                                      0,
                                      10,
                                    ),
                                  }),
                                RequestedMonth: ({ month }) =>
                                  DateInputMessage.MonthChanged({ month }),
                              },
                              view: (calendar) =>
                                CalendarRoot(h, calendar, {
                                  variant: "ghost",
                                  class: p.calendarClassName,
                                })
                                  .onMount(FocusCalendarDay({}))
                                  .children(
                                    calendar.months.map((grid) =>
                                      h.section.key(grid.title).children(
                                        CalendarHeader(h, calendar, {
                                          month: grid,
                                        }),
                                        CalendarGrid(h, calendar, {
                                          month: grid,
                                        }),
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
            .class(dateInputClasses.hint)
            .children(p.description),
        error &&
          h.p
            .id(h.id("error"))
            .attr("role", "status")
            .class(dateInputClasses.error)
            .children(error),
      );
  },
});
