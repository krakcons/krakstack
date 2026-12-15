import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { counterClasses } from "../classes";
import {
  CounterMessage,
  counterBehaviours,
  counterOptions,
  readSavedCountLayer,
  resolveCounterMessages,
  savedCountText,
} from "../index";

export const Counter = Html.component({
  ...counterOptions,
  reads: { localeConfig: krakstackLocaleRead },
})
  .make({
    ...counterBehaviours,
    view: (h, model) => {
      const titleId = h.id("title");
      const copy = resolveCounterMessages(
        h.props.locale ?? h.reads.localeConfig?.locale,
        h.props.messages,
      );
      const classes = { ...counterClasses, ...h.props.classes };
      const saving = model.saveStatus === "saving";
      return h.section
        .attr("aria-labelledby", titleId)
        .class(classes.root)
        .children(
          h.h2.id(titleId).class(classes.title).children(copy.title),
          h.output
            .attr("aria-labelledby", titleId)
            .class(classes.count)
            .children(String(model.count)),
          h.div.class(classes.actions).children(
            Button(h, {
              variant: "outline",
              props: { type: "button" },
              onPress: CounterMessage.Decremented(),
            }).children(copy.decrement),
            Button(h, {
              props: { type: "button" },
              onPress: CounterMessage.Incremented(),
            }).children(copy.increment),
            Button(h, {
              variant: "ghost",
              props: { type: "button" },
              onPress: CounterMessage.Reset(),
            }).children(copy.reset),
            Button(h, {
              variant: "secondary",
              props: { type: "button", disabled: saving },
              onPress: CounterMessage.SaveRequested(),
            }).children(saving ? copy.saving : copy.save),
          ),
          h.p
            .attr("role", "status")
            .children(savedCountText(h.queries.savedCount, copy)),
          h.p
            .attr("role", "alert")
            .children(model.saveStatus === "failed" ? copy.saveFailed : ""),
        );
    },
  })
  .pipe(Component.provide(readSavedCountLayer));
