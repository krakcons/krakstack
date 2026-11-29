import * as Native from "@effect/ui-native/Native";
import { counterBehavior, CounterMessage, counterOptions } from "./index.ts";
import { styles } from "./styles.ts";

const groupStyle = {
  flexDirection: "row",
  alignItems: "center",
  ...styles.group,
} satisfies Native.ViewStyle;

const buttonStyle = {
  width: styles.btn.size,
  height: styles.btn.size,
  borderRadius: styles.btn.radius,
  borderWidth: styles.btn.borderWidth,
  borderColor: styles.btn.borderColor,
  alignItems: "center",
  justifyContent: "center",
} satisfies Native.ViewStyle;

export const NativeCounter = Native.component(counterOptions).make({
  ...counterBehavior,
  view: (h, model) =>
    h.view.style(groupStyle).children(
      h.view
        .style(buttonStyle)
        .prop("accessible", true)
        .prop("role", "button")
        .on("press", CounterMessage.ClickedDecrement())
        .on("accessibilityTap", CounterMessage.ClickedDecrement())
        .children(h.text("−")),
      h.text.style(styles.value).children(String(model.count)),
      h.view
        .style(buttonStyle)
        .prop("accessible", true)
        .prop("role", "button")
        .on("press", CounterMessage.ClickedIncrement())
        .on("accessibilityTap", CounterMessage.ClickedIncrement())
        .children(h.text("+")),
    ),
});
