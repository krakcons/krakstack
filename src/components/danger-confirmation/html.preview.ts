import { Effect, Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { DangerConfirmation, RunConfirmation } from "./html";

const Confirmation = DangerConfirmation.pipe(
  Component.provide(
    RunConfirmation.layerFromConfirm(() =>
      Effect.runPromise(Effect.sleep("600 millis")),
    ),
  ),
);

export const Preview = Html.component({
  name: "DangerConfirmationPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.class("grid justify-items-start gap-4").children(
      Confirmation(h, {
        props: {
          locale: getLocale(),
          title: m.interactions_delete_title(),
          description: m.interactions_delete_description(),
          triggerLabel: m.interactions_delete_example(),
          confirmation: "DELETE",
        },
      }),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_local_only()),
    ),
});
