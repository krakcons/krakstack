import { UiSchema } from "@effect/ui";
import { BrowserHost, Html } from "@effect/ui/html";
import { Effect, Fiber, Schema } from "effect";
import { Dialog } from "../dialog/html";

const DialogHtmlPreview = Html.component({
  name: "DialogPreview",
  props: Schema.Struct({
    triggerLabel: Schema.String,
    closeLabel: Schema.String,
    title: Schema.String,
    description: Schema.String,
  }).annotate({ identifier: "DialogPreviewProps" }),
  model: Schema.Struct({ open: Schema.Boolean }).annotate({
    identifier: "DialogPreviewModel",
  }),
  message: UiSchema.TaggedEnum({ Open: {}, Close: {} }),
  restore: false,
}).make({
  init: () => ({ open: false }),
  update: {
    Open: ($) => $.evolve({ open: true }),
    Close: ($) => $.evolve({ open: false }),
  },
  view: (h, { open }) =>
    Dialog(h, {
      ...h.props,
      open,
      onOpen: () => ({ _tag: "Open" }),
      onClose: () => ({ _tag: "Close" }),
    }),
});

export const mountDialogPreview = (
  container: HTMLElement,
  props: Parameters<typeof DialogHtmlPreview.init>[0],
) => {
  const fiber = Effect.runFork(
    BrowserHost.mountEffect(DialogHtmlPreview, props, container, {
      head: false,
    }).pipe(Effect.andThen(Effect.never), Effect.scoped),
  );
  return () => Effect.runFork(Fiber.interrupt(fiber));
};
