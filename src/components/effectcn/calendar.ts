import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Calendar } from "effect/ui/kit"
import { DateTime } from "effect"
import { cn } from "@/lib/cn"

/** What the kit's `Calendar` passes to its `view` closure. A `DatePicker`'s or `RangeCalendar`'s parts fit too. */
export type CalendarParts = Pick<
  Component.Headless.Parts<typeof Calendar>,
  "root" | "previous" | "next" | "weekday" | "weekdays" | "months"
>

/** One shown month of `calendar.months`: its `title`, `weeks`, and `heading`, `grid`, `cell` and `day` parts. */
export type CalendarMonth = CalendarParts["months"][number]

const rootVariants = {
  card: "rounded-lg border bg-card p-3 shadow-sm",
  ghost: ""
} as const

const navClass = "inline-grid size-7 shrink-0 place-items-center rounded-sm border border-input bg-background " +
  "text-foreground transition-colors duration-150 hover:bg-accent data-[disabled]:cursor-not-allowed " +
  "data-[disabled]:opacity-40 data-[disabled]:hover:bg-background [&_svg]:size-3.5 rtl:[&_svg]:rotate-180"

const cellClass = "p-0 text-center"

const dayClass = "inline-grid size-8 place-items-center rounded-sm p-0 text-[13px] text-foreground tabular-nums " +
  "transition-colors duration-150 hover:bg-accent focus-visible:relative focus-visible:outline-offset-1 " +
  "not-data-[selected]:data-[today]:bg-accent data-[today]:font-semibold " +
  "not-data-[selected]:data-[outside-month]:text-muted-foreground not-data-[selected]:data-[outside-month]:opacity-55 " +
  "data-[selected]:bg-brand data-[selected]:text-brand-foreground data-[selected]:hover:bg-brand " +
  "data-[unavailable]:cursor-not-allowed data-[unavailable]:text-muted-foreground data-[unavailable]:line-through " +
  "data-[unavailable]:hover:bg-transparent " +
  "data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground data-[disabled]:opacity-35! " +
  "data-[disabled]:hover:bg-transparent"

const Chevron = <Msg>(h: Html.H<Msg>, d: string) =>
  h.el("svg")
    .attrs({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "aria-hidden": "true" })
    .children(h.el("path").attr("d", d))

/** The element around the header and the grid. `variant: "ghost"` drops the card, for a calendar inside one. */
export const CalendarRoot = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: { readonly variant?: keyof typeof rootVariants | undefined; readonly class?: string | undefined } = {}
) =>
  calendar.root(
    h.div.class(
      cn(
        "inline-flex w-fit flex-col gap-2.5 text-[13px] outline-none data-[disabled]:opacity-60",
        rootVariants[options.variant ?? "card"],
        options.class
      )
    )
  )

/**
 * The month and year. It labels the grid, so keep it in the tree: hide it with `class: "sr-only"`.
 * `month` picks one of `calendar.months`, the first by default.
 */
export const CalendarHeading = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: { readonly month?: CalendarMonth | undefined; readonly class?: string | undefined } = {}
) => {
  const month = options.month ?? calendar.months[0]
  return month.heading(h.div.class(cn("flex-1 text-center text-[13px] font-medium", options.class))).children(
    month.title
  )
}

export const CalendarPrevious = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: { readonly class?: string | undefined } = {}
) => calendar.previous(h.button.class(cn(navClass, options.class))).children(Chevron(h, "M15 6l-6 6 6 6"))

export const CalendarNext = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: { readonly class?: string | undefined } = {}
) => calendar.next(h.button.class(cn(navClass, options.class))).children(Chevron(h, "M9 6l6 6-6 6"))

/** The usual header: previous, the title, next. Compose the three parts yourself for another layout. */
export const CalendarHeader = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: { readonly month?: CalendarMonth | undefined; readonly class?: string | undefined } = {}
) =>
  h.div.class(cn("flex min-h-7 items-center gap-1", options.class)).children(
    CalendarPrevious(h, calendar),
    CalendarHeading(h, calendar, { month: options.month }),
    CalendarNext(h, calendar)
  )

/**
 * The whole table: the weekday row and a button for every day.
 * `unavailable` strikes a day through: it stays focusable but can't be picked.
 * `month` picks one of `calendar.months`, the first by default.
 */
export const CalendarGrid = <Msg>(
  h: Html.H<Msg>,
  calendar: CalendarParts,
  options: {
    readonly month?: CalendarMonth | undefined
    readonly unavailable?: ((date: DateTime.Utc) => boolean) | undefined
    readonly class?: string | undefined
    /** Replace the look of every cell or day, as `#ui/range-calendar` does. */
    readonly cellClass?: string | undefined
    readonly dayClass?: string | undefined
  } = {}
) => {
  const month = options.month ?? calendar.months[0]
  return month.grid(h.table.class(cn("border-separate border-spacing-x-0 border-spacing-y-0.5", options.class))).children(
    h.thead(
      h.tr(
        ...calendar.weekdays.map((weekday, index) =>
          calendar.weekday({
            element: h.th.class("h-6 w-8 p-0 text-xs font-normal text-muted-foreground"),
            index
          }).children(weekday.short)
        )
      )
    ),
    h.tbody(
      ...month.weeks.map((week) =>
        h.tr(
          ...week.map((date) =>
            month.cell({ element: h.td.class(options.cellClass ?? cellClass), date }).children(
              month.day({
                element: h.button.class(options.dayClass ?? dayClass),
                date,
                unavailable: options.unavailable?.(date)
              }).children(String(DateTime.getPartUtc(date, "day")))
            )
          )
        )
      )
    )
  )
}
