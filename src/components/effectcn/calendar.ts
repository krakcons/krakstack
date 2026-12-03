// From https://effectcn.com/r/calendar.json, with Effect 4.2 imports.
import { DateTime } from "effect";
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Calendar } from "effect/ui/kit";
import { ChevronLeft, ChevronRight } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";

type Parts = Pick<
  Component.Headless.Parts<typeof Calendar>,
  "root" | "previous" | "next" | "weekday" | "weekdays" | "months"
>;
type Month = Parts["months"][number];

const navClass =
  "inline-grid size-7 shrink-0 place-items-center rounded-sm border border-input bg-background " +
  "text-foreground transition-colors duration-150 hover:bg-accent data-[disabled]:cursor-not-allowed " +
  "data-[disabled]:opacity-40 data-[disabled]:hover:bg-background [&_svg]:size-3.5 rtl:[&_svg]:rotate-180";

const dayClass =
  "inline-grid size-8 place-items-center rounded-sm p-0 text-[13px] text-foreground tabular-nums " +
  "transition-colors duration-150 hover:bg-accent focus-visible:relative focus-visible:outline-offset-1 " +
  "not-data-[selected]:data-[today]:bg-accent data-[today]:font-semibold " +
  "not-data-[selected]:data-[outside-month]:text-muted-foreground not-data-[selected]:data-[outside-month]:opacity-55 " +
  "data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:bg-primary " +
  "data-[unavailable]:cursor-not-allowed data-[unavailable]:text-muted-foreground data-[unavailable]:line-through " +
  "data-[unavailable]:hover:bg-transparent " +
  "data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground data-[disabled]:opacity-35! " +
  "data-[disabled]:hover:bg-transparent";

export const CalendarRoot = <Msg>(
  h: Html.H<Msg>,
  calendar: Parts,
  options: {
    readonly variant?: "card" | "ghost";
    readonly class?: string | undefined;
  } = {},
) =>
  calendar.root(
    h.div.class(
      cn(
        "inline-flex w-fit flex-col gap-2.5 text-[13px] outline-none data-[disabled]:opacity-60",
        options.variant !== "ghost" &&
          "bg-card rounded-lg border p-3 shadow-sm",
        options.class,
      ),
    ),
  );

export const CalendarHeader = <Msg>(
  h: Html.H<Msg>,
  calendar: Parts,
  month: Month,
) =>
  h.div
    .class("flex min-h-7 items-center gap-1")
    .children(
      calendar.previous(h.button.class(navClass)).children(ChevronLeft(h)),
      month
        .heading(h.h3.class("flex-1 text-center text-[13px] font-medium"))
        .children(month.title),
      calendar.next(h.button.class(navClass)).children(ChevronRight(h)),
    );

export const CalendarGrid = <Msg>(
  h: Html.H<Msg>,
  calendar: Parts,
  month: Month,
) =>
  month
    .grid(
      h.table.class("border-separate border-spacing-x-0 border-spacing-y-0.5"),
    )
    .children(
      h.thead(
        h.tr.children(
          calendar.weekdays.map((weekday, index) =>
            calendar
              .weekday({
                element: h.th
                  .key(weekday.long)
                  .class(
                    "h-6 w-8 p-0 text-xs font-normal text-muted-foreground",
                  ),
                index,
              })
              .children(weekday.short),
          ),
        ),
      ),
      h.tbody(
        month.weeks.map((week) =>
          h.tr
            .key(String(week[0]?.epochMilliseconds))
            .children(
              week.map((date) =>
                month
                  .cell({
                    element: h.td
                      .key(String(date.epochMilliseconds))
                      .class("p-0 text-center"),
                    date,
                  })
                  .children(
                    month
                      .day({ element: h.button.class(dayClass), date })
                      .children(String(DateTime.getPartUtc(date, "day"))),
                  ),
              ),
            ),
        ),
      ),
    );
