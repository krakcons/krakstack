import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { ToastProvider, ToastRequests } from "@krak-stack/registry/toast/html";

const Message = UiSchema.TaggedEnum({ Save: {} });
const SaveButton = Html.component({
  name: "SaveButton",
  model: Schema.Null,
  message: Message,
}).make({
  init: () => null,
  update: {
    Save: ($) =>
      $.send(ToastRequests, {
        _tag: "RequestedAdd",
        toast: { id: "saved", title: "Saved", type: "success" },
      }),
  },
  view: (h) =>
    h.button
      .attr("type", "button")
      .on("click", Message.Save())
      .children("Save"),
});

export const appView = <Msg>(h: Html.H<Msg>, locale: string) =>
  ToastProvider(h, { props: { locale }, view: () => SaveButton(h, {}) });
