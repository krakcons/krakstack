import { Html } from "effect/ui/html";
import { Input } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { cn } from "@/lib/utils";
import { resolveCronInputClasses } from "../classes";
import {
  CronMessage,
  cronInputBehaviours,
  cronInputOptions,
  formatCronRun,
  getCronMessages,
  getCronPreview,
} from "../index";

export { getCronPreview } from "../index";
export { CronDraftSchema, formatCronDraft } from "../schema";
export type { CronInputSharedProps as CronInputProps } from "../schema";

export const CronInput = Html.component({
  ...cronInputOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...cronInputBehaviours,
  view: (h) => {
    const cronInputClasses = resolveCronInputClasses(h.props.classes);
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
      .class(cn(cronInputClasses.root, className))
      .attr("data-slot", "cron-input")
      .children(
        h.label
          .class(cronInputClasses.label)
          .attr("for", h.id("input"))
          .children(label ?? copy.label),
        Input(h, {
          props: { value, disabled },
          class: cn(cronInputClasses.expression, inputClassName),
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
        h.p.id(h.id("help")).class(cronInputClasses.hint).children(copy.help),
        dates && first
          ? h.details
              .class(cronInputClasses.summary)
              .children(
                h.summary
                  .class(cronInputClasses.examplesToggle)
                  .children(
                    h.span
                      .class(cronInputClasses.examplesHeading)
                      .children(copy.next),
                    " · ",
                    h.time
                      .attrs({ datetime: first.toISOString(), title: timeZone })
                      .children(formatCronRun(first, locale, timeZone, true)),
                    ` +${dates.length - 1}`,
                  ),
                h.p.class(cronInputClasses.examples).children(timeZone),
                h.ol
                  .class(cronInputClasses.exampleList)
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
              .class(cronInputClasses.error)
              .children(copy.error),
      );
  },
});
