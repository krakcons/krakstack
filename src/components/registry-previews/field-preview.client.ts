import { BrowserHost, Html } from "effect/ui/html";
import { Effect, Fiber, Schema } from "effect";
import { Field } from "../field/html";

const FieldHtmlPreview = Html.component({
  name: "FieldPreview",
  props: Schema.Struct({
    email: Schema.String,
    emailError: Schema.String,
    message: Schema.String,
    description: Schema.String,
  }).annotate({ identifier: "FieldPreviewProps" }),
  model: Schema.Void,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => undefined,
  update: () => undefined,
  view: (h) =>
    h.div.style({ display: "grid", gap: "1rem" }).children(
      Field(h, {
        key: "email",
        label: h.props.email,
        error: h.props.emailError,
        control: h.input.attr("type", "email").attr("value", "example"),
      }),
      Field(h, {
        key: "message",
        label: h.props.message,
        description: h.props.description,
        control: h.textarea.attr("rows", "3"),
      }),
    ),
});

export const mountFieldPreview = (
  container: HTMLElement,
  props: Parameters<typeof FieldHtmlPreview.init>[0],
) => {
  const fiber = Effect.runFork(
    BrowserHost.mountEffect(FieldHtmlPreview, props, container, {
      head: false,
    }).pipe(Effect.andThen(Effect.never), Effect.scoped),
  );
  return () => Effect.runFork(Fiber.interrupt(fiber));
};
