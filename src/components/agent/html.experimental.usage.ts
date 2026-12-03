import { Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import {
  AgentWidget,
  ConversationHost,
  type AgentWidgetHost,
} from "./html.experimental";

// Create one binding per conversation. On scope changes, replace the
// component (not just its props) so its old subscription and commands close.
export const makeConversationView = (host: AgentWidgetHost) => {
  const Widget = AgentWidget.pipe(
    Component.provide(ConversationHost.layer(host), { local: true }),
  );

  return Html.component({
    name: "ConversationPage",
    model: Schema.Null,
    message: Schema.Never,
    restore: false,
  }).make({
    init: () => null,
    update: () => null,
    view: (h) => Widget(h, { props: { locale: "en" } }),
  });
};
