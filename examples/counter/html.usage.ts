import { Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { Counter } from "./html";
import { saveDemoCountLayer } from "./index";

export const Example = Html.component({
  name: "CounterExample",
  model: Schema.Null,
  message: Schema.Never,
})
  .make({
    init: () => null,
    update: () => null,
    view: (h) =>
      Counter(h, {
        key: "example",
        props: { counterId: "example", initialCount: 5 },
      }),
  })
  .pipe(Component.provide(saveDemoCountLayer));
