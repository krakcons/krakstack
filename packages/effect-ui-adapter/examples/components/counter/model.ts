import { View } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { counterBehavior, counterOptions } from "./index.ts";

// React and Solid render their own JSX; the adapter only needs the model.
export const Counter = Html.component(counterOptions).make({
  ...counterBehavior,
  view: () => View.text(""),
});
