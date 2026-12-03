import { Html } from "effect/ui/html";
import { Input } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { cn } from "@/lib/utils";
import {
  CronMessage,
  cronExpressionEditorBehaviours,
  cronExpressionEditorOptions,
  formatCronRun,
  getCronMessages,
  getCronPreview,
} from "./index";

export { getCronPreview } from "./index";
export { CronDraftSchema, formatCronDraft } from "./schema";
export type { CronExpressionEditorSharedProps as CronExpressionEditorProps } from "./schema";

export const CronExpressionEditor = Html.component({
  ...cronExpressionEditorOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...cronExpressionEditorBehaviours,
  view: (h) => {
    const {
      className,
      value,
      disabled,
      timeZone,
      referenceTime,
      label,
      name,
      inputClassName,
    } = h.props;
    const locale = h.props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = getCronMessages(locale);
    const dates = getCronPreview(value, timeZone, referenceTime);
    const first = dates?.[0];
    return h.div
      .class(cn("grid min-w-0 gap-2", className))
      .attr("data-slot", "cron-expression-editor")
      .children(
        h.label
          .class("text-sm font-medium")
          .attr("for", h.id("input"))
          .children(label ?? copy.label),
        Input(h, {
          props: { value, disabled },
          class: cn("font-mono tracking-wide", inputClassName),
        })
          .id(h.id("input"))
          .attrs({
            name,
            placeholder: "*/15 9 * * 1-5",
            autocomplete: "off",
            autocapitalize: "off",
            spellcheck: "false",
            "aria-invalid": dates ? "false" : "true",
            "aria-describedby": `${h.id("help")}${dates ? "" : ` ${h.id("error")}`}`,
          })
          .on(
            "keydown",
            ({ key, ctrl, meta, alt, composing }) =>
              !composing &&
              !ctrl &&
              !meta &&
              !alt &&
              key.length === 1 &&
              !/[\d*/,\- ]/.test(key)
                ? CronMessage.Blocked()
                : undefined,
            { preventDefault: true },
          )
          .on("input", ({ value, selectionStart }) =>
            CronMessage.Edited({
              value,
              cursor: selectionStart ?? value.length,
            }),
          ),
        h.p
          .id(h.id("help"))
          .class("text-muted-foreground text-xs")
          .children(copy.help),
        dates && first
          ? h.details
              .class("text-muted-foreground min-w-0 text-xs")
              .children(
                h.summary
                  .class("cursor-pointer rounded-sm outline-offset-4")
                  .children(
                    h.span
                      .class("text-foreground font-medium")
                      .children(copy.next),
                    " · ",
                    h.time
                      .attrs({ datetime: first.toISOString(), title: timeZone })
                      .children(formatCronRun(first, locale, timeZone, true)),
                    ` +${dates.length - 1}`,
                  ),
                h.p.class("mt-2 break-all").children(timeZone),
                h.ol
                  .class("mt-1 grid gap-1")
                  .children(
                    dates.map((date) =>
                      h.li
                        .key(date.toISOString())
                        .children(
                          h.time
                            .attr("datetime", date.toISOString())
                            .children(formatCronRun(date, locale, timeZone)),
                        ),
                    ),
                  ),
              )
          : h.p
              .id(h.id("error"))
              .attr("role", "status")
              .class("text-destructive text-sm")
              .children(copy.error),
      );
  },
});
