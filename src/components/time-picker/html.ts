import { Effect, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Popover } from "effect/ui/kit";
import { Clock } from "lucide";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { Input, inputVariants } from "@/components/effectcn/input";
import {
  PopoverPopup,
  PopoverPositioner,
  PopoverTitle,
} from "@/components/effectcn/popover";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { X, createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  TimePickerMessage,
  getTimePickerColumns,
  getTimePickerDisplay,
  getTimePickerMessages,
  timePickerBehaviours,
  timePickerError,
  timePickerOptions,
  timePickerPlaceholder,
} from "./index";

export {
  TimeOnlySchema,
  MinuteStepSchema,
  getTimePickerState,
  parseTimeOnly,
  Time12HourSchema,
  parse12HourTime,
  TimeSecondSchema,
  TimeMillisecondSchema,
  parseTimeValue,
  formatTimeValue,
} from "./schema";
export type {
  TimePickerSharedProps as TimePickerProps,
  TimePickerMessages,
  TimePrecision,
} from "./schema";

const ClockIcon = createLucideIcon(Clock);
const ApplyTimeValidity = Mount.make(
  "ApplyTimeValidity",
  { args: { error: Schema.String } },
  (input: HTMLInputElement, _, changes) =>
    changes.pipe(
      Stream.runForEach(({ error }) =>
        Effect.sync(() => input.setCustomValidity(error)),
      ),
      Effect.as(Component.noop),
    ),
);

export const TimePicker = Html.component({
  ...timePickerOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...timePickerBehaviours,
  view: (h, model) => {
    const p = h.props;
    const { precision = "minute", hourCycle = 12 } = p;
    const copy = getTimePickerMessages(
      p.locale ?? h.reads.localeConfig?.locale,
      p.messages,
    );
    const { status, displayValue } = getTimePickerDisplay(p, model.draft);
    const error = timePickerError(status, hourCycle, precision, copy);
    const locked = Boolean(p.disabled || p.readOnly);
    const triggerDisabled = locked || status === "invalid-range";
    const describedBy =
      [p.description && h.id("description"), error && h.id("error")]
        .filter(Boolean)
        .join(" ") || undefined;
    return h.div
      .class(cn("grid min-w-0 gap-2", p.className))
      .attrs({ "data-slot": "time-picker", "data-state": status })
      .children(
        h.label
          .attr("for", h.id("input"))
          .class("text-sm font-medium")
          .children(p.label ?? copy.label),
        h.div.class("flex min-w-0 gap-2").children(
          Input(h, {
            props: { value: displayValue, disabled: p.disabled },
            class: cn("min-w-0 flex-1 tabular-nums", p.inputClassName),
            onUpdate: ({ value }) => TimePickerMessage.Edited({ text: value }),
          })
            .id(h.id("input"))
            .attrs({
              readonly: p.readOnly ? "" : undefined,
              required: p.required ? "" : undefined,
              spellcheck: "false",
              autocomplete: "off",
              placeholder: timePickerPlaceholder(hourCycle, precision),
              "aria-invalid": error ? "true" : "false",
              "aria-describedby": describedBy,
            })
            .onMount(ApplyTimeValidity({ error: error ?? "" }))
            .on("blur", TimePickerMessage.Blurred()),
          h.input
            .attrs({ type: "hidden", name: p.name })
            .disabled(p.disabled ?? false)
            .value(p.value),
          Popover(h, {
            props: {
              open: model.open && !triggerDisabled,
              align: "end",
              sideOffset: 4,
            },
            onEmit: {
              RequestedOpen: () => TimePickerMessage.Opened(),
              RequestedClose: () => TimePickerMessage.Closed(),
              Settled: ({ open }) =>
                open ? undefined : TimePickerMessage.Closed(),
            },
            view: (popover) => {
              const portal = popover.portal(h.div);
              return h.div.class("contents").children(
                popover
                  .trigger({
                    element: h.button
                      .class(
                        buttonVariants({ variant: "outline", size: "icon" }),
                      )
                      .attr("aria-label", copy.open),
                    disabled: triggerDisabled,
                  })
                  .children(ClockIcon(h)),
                portal &&
                  portal.children(
                    PopoverPositioner(h, popover).children(
                      PopoverPopup(h, popover, {
                        size: "auto",
                        class: cn(
                          "max-w-[calc(100vw-2rem)] gap-3 p-3",
                          p.contentClassName,
                        ),
                      }).children(
                        PopoverTitle(h, popover, { class: "sr-only" }).children(
                          p.label ?? copy.label,
                        ),
                        h.div
                          .class("flex flex-wrap items-start gap-2")
                          .children(
                            getTimePickerColumns(p, status).map((column) =>
                              h.label
                                .key(column.key)
                                .class(
                                  cn(
                                    "grid min-w-12 flex-1 gap-1 text-xs",
                                    p.columnClassName,
                                  ),
                                )
                                .children(
                                  copy[column.key],
                                    // Keep a visible native listbox for each precision column.
                                    // Kit Select opens another popup instead of a scrollable list.
                                    h.select
                                    .class(
                                      inputVariants({
                                        class:
                                          "h-36 p-1 tabular-nums disabled:opacity-50",
                                      }),
                                    )
                                    .attr("size", "6")
                                    .disabled(column.values.length === 0)
                                    .value(String(column.selected))
                                    .on("change", ({ value }) => {
                                      const next = column.select(Number(value));
                                      return next === undefined
                                        ? undefined
                                        : TimePickerMessage.Picked({
                                            value: next,
                                          });
                                    })
                                    .children(
                                      column.values.map((value) =>
                                        h.option
                                          .key(String(value))
                                          .class(p.optionClassName ?? "")
                                          .attr("value", String(value))
                                          .attr(
                                            "selected",
                                            value === column.selected
                                              ? ""
                                              : undefined,
                                          )
                                          .children(column.format(value)),
                                      ),
                                    ),
                                ),
                            ),
                          ),
                        Button(h, {
                          variant: "outline",
                          props: { type: "button" },
                          onPress: TimePickerMessage.Closed(),
                        }).children(copy.done),
                      ),
                    ),
                  ),
              );
            },
          }),
          p.clearable !== false &&
            p.value !== "" &&
            Button(h, {
              variant: "ghost",
              size: "icon",
              props: { type: "button", disabled: locked },
              onPress: TimePickerMessage.Cleared(),
            })
              .attr("aria-label", copy.clear)
              .children(X(h)),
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
