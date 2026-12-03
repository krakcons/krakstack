import { Effect, Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AsyncActionButton, RunAsyncAction } from "./html";

const Action = AsyncActionButton.pipe(
  Component.provide(
    RunAsyncAction.layerFromEffect(() => Effect.sleep("600 millis")),
  ),
);

export const Preview = Html.component({
  name: "AsyncActionButtonPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.class("grid justify-items-start gap-4").children(
      Action(h, {
        props: { label: m.interactions_run_action(), locale: getLocale() },
      }),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_local_only()),
    ),
});
