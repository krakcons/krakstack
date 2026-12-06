import { Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { KrakstackProvider } from "@/components/krakstack-provider/html";
import { getLocale } from "@/paraglide/runtime";
import { Counter } from "./html";
import { saveDemoCountLayer } from "./index";
import { counterPreviewExamples } from "./index.preview";

export const Preview = Html.component({
  name: "CounterPreview",
  model: Schema.Null,
  message: Schema.Never,
})
  .make({
    init: () => null,
    update: () => null,
    view: (h) =>
      KrakstackProvider(h, {
        props: { locale: getLocale() },
        view: () =>
          h.div
            .class("flex flex-wrap gap-6")
            .children(
              ...counterPreviewExamples.map(({ key, props }) =>
                Counter(h, { key, props }),
              ),
            ),
      }),
  })
  .pipe(Component.provide(saveDemoCountLayer));
