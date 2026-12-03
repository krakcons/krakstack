import { Effect, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Popover } from "effect/ui/kit";
import { Clock } from "lucide";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { Input, InputGroup } from "@/components/effectcn/input";
import {
  PopoverPopup,
  PopoverPositioner,
  PopoverTitle,
} from "@/components/effectcn/popover";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { X, createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  TimeInputMessage,
  getTimeInputColumns,
  getTimeInputMessages,
  timeInputBehaviours,
  timeInputError,
  timeInputOptions,
} from "./index";
import { getTimeInputState, timePrecisionUnit } from "./schema";

export {
  TimeOnlySchema,
  MinuteStepSchema,
  getTimeInputState,
  parseTimeOnly,
  Time12HourSchema,
  parse12HourTime,
  TimeSecondSchema,
  TimeMillisecondSchema,
  parseTimeValue,
  formatTimeValue,
} from "./schema";
export type {
  TimeInputSharedProps as TimeInputProps,
  TimeInputMessages,
  TimePrecision,
} from "./schema";

const ClockIcon = createLucideIcon(Clock);
const actionButton = {
  variant: "ghost",
  size: "icon-sm",
  class: "size-6",
} as const;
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

const CenterTimeOption = Mount.make(
  "CenterTimeOption",
  { args: { selected: Schema.Number } },
  (viewport: HTMLDivElement, _, changes) =>
    changes.pipe(
      Stream.runForEach(({ selected }) =>
        Effect.sync(() => {
          const option = viewport.querySelector<HTMLElement>(
            `[data-time-option="${selected}"]`,
          );
          if (option) {
            viewport.scrollTop =
              option.offsetTop -
              (viewport.clientHeight - option.offsetHeight) / 2;
          }
        }),
      ),
      Effect.as(Component.noop),
    ),
);

export const TimeInput = Html.component({
  ...timeInputOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...timeInputBehaviours,
  view: (h, model) => {
    const p = h.props;
    const { precision = "minute" } = p;
    const copy = getTimeInputMessages(
      p.locale ?? h.reads.localeConfig?.locale,
      p.messages,
    );
    const status = getTimeInputState(p);
    const error = timeInputError(status, precision, copy);
    const locked = Boolean(p.disabled || p.readOnly);
    const showClear = p.clearable !== false && p.value !== "";
    const triggerDisabled = locked || status === "invalid-range";
    const describedBy =
      [p.description && h.id("description"), error && h.id("error")]
        .filter(Boolean)
        .join(" ") || undefined;
    return h.div
      .class(cn("grid min-w-0 gap-2", p.className))
      .attrs({ "data-slot": "time-input", "data-state": status })
      .children(
        h.label
          .attr("for", h.id("input"))
          .class("text-sm font-medium")
          .children(p.label ?? copy.label),
        h.input
          .attrs({ type: "hidden", name: p.name })
          .disabled(p.disabled ?? false)
          .value(p.value),
        InputGroup(h, {
          class:
            "min-w-0 gap-1 pe-1 has-[input[readonly]]:bg-muted [&>input[data-disabled]]:opacity-100",
        })
          .attr("data-slot", "time-input-controls")
          .children(
            Input(h, {
              props: { value: p.value, disabled: p.disabled },
              class: cn(
                "min-w-0 tabular-nums [&::-webkit-calendar-picker-indicator]:hidden",
                p.inputClassName,
              ),
              onUpdate: TimeInputMessage.Edited,
            })
              .id(h.id("input"))
              .attrs({
                type: "time",
                step: String(timePrecisionUnit(precision) / 1000),
                readonly: p.readOnly ? "" : undefined,
                required: p.required ? "" : undefined,
                "aria-invalid": error ? "true" : "false",
                "aria-describedby": describedBy,
              })
              .onMount(ApplyTimeValidity({ error: error ?? "" })),
            showClear &&
              Button(h, {
                ...actionButton,
                props: { type: "button", disabled: locked },
                onPress: TimeInputMessage.Cleared(),
              })
                .attr("aria-label", copy.clear)
                .children(X(h)),
            Popover(h, {
              props: {
                open: model.open && !triggerDisabled,
                align: "end",
                sideOffset: 4,
              },
              onEmit: {
                RequestedOpen: () => TimeInputMessage.Opened(),
                RequestedClose: () => TimeInputMessage.Closed(),
                Settled: ({ open }) =>
                  open ? undefined : TimeInputMessage.Closed(),
              },
              view: (popover) => {
                const portal = popover.portal(h.div);
                return h.div.class("contents").children(
                  popover
                    .trigger({
                      element: h.button
                        .class(buttonVariants(actionButton))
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
                            "max-h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] gap-3 overflow-y-auto p-3",
                            precision === "millisecond"
                              ? "w-112"
                              : precision === "second"
                                ? "w-96"
                                : "w-72",
                            p.contentClassName,
                          ),
                        }).children(
                          PopoverTitle(h, popover, {
                            class: "sr-only",
                          }).children(p.label ?? copy.label),
                          h.div.class("flex items-start gap-2").children(
                            getTimeInputColumns(p, status).map((column) =>
                              h.div
                                .key(column.key)
                                .class(
                                  cn(
                                    "grid min-w-0 flex-1 gap-1 text-xs",
                                    p.columnClassName,
                                  ),
                                )
                                .children(
                                  h.span
                                    .id(h.id(column.key))
                                    .class(
                                      "text-muted-foreground truncate text-center font-medium",
                                    )
                                    .children(copy[column.key]),
                                  h.div
                                    .attrs({
                                      role: "radiogroup",
                                      "aria-labelledby": h.id(column.key),
                                    })
                                    .class(
                                      "relative flex h-56 min-w-0 flex-col gap-1 overflow-y-auto overscroll-contain p-1",
                                    )
                                    .onMount(
                                      CenterTimeOption({
                                        selected: column.selected,
                                      }),
                                    )
                                    .children(
                                      column.values.map((value) =>
                                        h.label
                                          .key(String(value))
                                          .attrs({
                                            "data-component":
                                              "time-input-option",
                                            "data-time-option": String(value),
                                          })
                                          .class(
                                            cn(
                                              buttonVariants({
                                                variant:
                                                  status === "valid" &&
                                                  value === column.selected
                                                    ? "secondary"
                                                    : "ghost",
                                              }),
                                              "has-focus-visible:ring-ring relative w-full min-w-0 shrink-0 cursor-pointer px-1 tabular-nums has-focus-visible:ring-2",
                                              p.optionClassName,
                                            ),
                                          )
                                          .children(
                                            h.input
                                              .class("sr-only")
                                              .attrs({
                                                type: "radio",
                                                name: h.id(
                                                  column.key + "-options",
                                                ),
                                                value: String(value),
                                              })
                                              .checked(
                                                status === "valid" &&
                                                  value === column.selected,
                                              )
                                              .on("change", ({ checked }) => {
                                                const next = checked
                                                  ? column.select(value)
                                                  : undefined;
                                                return next === undefined
                                                  ? undefined
                                                  : TimeInputMessage.Picked({
                                                      value: next,
                                                    });
                                              }),
                                            column.format(value),
                                          ),
                                      ),
                                    ),
                                ),
                            ),
                          ),
                          Button(h, {
                            variant: "outline",
                            props: { type: "button" },
                            onPress: TimeInputMessage.Closed(),
                          }).children(copy.done),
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
