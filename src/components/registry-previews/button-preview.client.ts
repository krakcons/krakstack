import { UiSchema } from "@effect/ui";
import { BrowserHost, Html } from "@effect/ui/html";
import { Effect, Fiber, Schema } from "effect";
import { Button } from "../button/html";

const ButtonPreview = Html.component({
  name: "ButtonPreview",
  props: Schema.Struct({
    primary: Schema.String,
    outline: Schema.String,
    ghost: Schema.String,
    destructive: Schema.String,
    disabled: Schema.String,
  }),
  model: Schema.Number,
  message: UiSchema.TaggedEnum({ Pressed: {} }),
  restore: false,
}).make({
  init: () => 0,
  update: ({ model }) => model + 1,
  view: (h, count) =>
    h.div.class("grid justify-items-center gap-4").children(
      h.div.class("flex flex-wrap justify-center gap-2").children(
        Button(h, { onPress: { _tag: "Pressed" } }).children(h.props.primary),
        Button(h, {
          variant: "outline",
          onPress: { _tag: "Pressed" },
        }).children(h.props.outline),
        Button(h, {
          variant: "ghost",
          onPress: { _tag: "Pressed" },
        }).children(h.props.ghost),
        Button(h, {
          variant: "destructive",
          onPress: { _tag: "Pressed" },
        }).children(h.props.destructive),
        Button(h, { props: { disabled: true } }).children(h.props.disabled),
      ),
      h.output.class("text-muted-foreground text-sm").children(String(count)),
    ),
});

export const mountButtonPreview = (
  container: HTMLElement,
  props: Parameters<typeof ButtonPreview.init>[0],
) => {
  const fiber = Effect.runFork(
    BrowserHost.mountEffect(ButtonPreview, props, container, {
      head: false,
    }).pipe(Effect.andThen(Effect.never), Effect.scoped),
  );
  return () => Effect.runFork(Fiber.interrupt(fiber));
};
