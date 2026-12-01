import { Html } from "@effect/ui/html";
import { Button } from "@effect/ui-kit";
import { counterBehavior, CounterMessage, counterOptions } from "./index.ts";

export const Counter = Html.component(counterOptions).make({
  ...counterBehavior,
  view: (h, model) =>
    h.div
      .class("button-group")
      .attr("role", "group")
      .attr("aria-label", "Counter / Compteur")
      .children(
        Button(h, { onPress: CounterMessage.ClickedDecrement() })
          .class("btn")
          .attr("data-variant", "outline")
          .attr("data-size", "icon")
          .children("−"),
        h.output(String(model.count)),
        Button(h, { onPress: CounterMessage.ClickedIncrement() })
          .class("btn")
          .attr("data-variant", "outline")
          .attr("data-size", "icon")
          .children("+"),
      ),
});
