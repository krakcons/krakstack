import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { AppSwitcherPropsSchema, type AppSwitcherProps } from "./schema";

const defaults = {
  en: {
    label: "Switch application",
    current: "Current application",
    empty: "No applications available",
  },
  fr: {
    label: "Changer d’application",
    current: "Application actuelle",
    empty: "Aucune application disponible",
  },
};

export const appSwitcherMessages = (
  locale = "en",
  messages?: AppSwitcherProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? defaults.fr : defaults.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const AppSwitcherMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
}).annotate({ identifier: "AppSwitcherMessage" });

export const appSwitcherOptions = {
  name: "AppSwitcher",
  props: AppSwitcherPropsSchema,
  model: Schema.Boolean,
  message: AppSwitcherMessage,
  restore: false,
} as const;

type Message = typeof AppSwitcherMessage.Type;
const update: (
  context: Component.Update<boolean, Message, never, AppSwitcherProps>,
  message: Message,
) => boolean = Component.define(appSwitcherOptions).update({
  Opened: ($) => !$.props.disabled,
  Closed: () => false,
});

export const appSwitcherBehaviours = {
  init: () => false,
  update,
};
