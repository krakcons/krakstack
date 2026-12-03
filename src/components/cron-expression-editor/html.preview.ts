import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { CronExpressionEditor } from "./html";
import { CronEvents } from "./index";
import { cronExamples, initialCron, previewSchedule } from "./index.preview";

export const Preview = Html.component({
  name: "CronExpressionEditorPreview",
  model: Schema.String,
  message: CronEvents,
}).make({
  init: () => initialCron,
  update: { ValueChanged: (_, { value }) => value },
  view: (h, value) =>
    h.div.class("grid gap-5").children(
      CronExpressionEditor(h, {
        props: { ...previewSchedule, value, locale: getLocale() },
        onEmit: (event) => event,
      }),
      h.div.class("grid gap-2 border-t pt-3").children(
        h.p
          .class("text-muted-foreground text-xs")
          .children(m.cron_examples_help()),
        h.div.class("flex flex-wrap gap-2").children(
          cronExamples().map((example) =>
            Button(h, {
              variant: "outline",
              size: "sm",
              props: { type: "button" },
              onPress: CronEvents.ValueChanged({ value: example.value }),
            })
              .key(example.value)
              .children(example.label),
          ),
        ),
      ),
    ),
});
