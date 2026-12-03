import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  ThemeSchema,
  ThemeSwitcherPropsSchema,
  themes,
  type ThemeSwitcherMessageTranslations,
} from "./schema";

const defaults = {
  en: { title: "Switch theme", light: "Light", dark: "Dark", system: "System" },
  fr: {
    title: "Changer de thème",
    light: "Clair",
    dark: "Sombre",
    system: "Système",
  },
};
export const themeMessages = (
  locale = "en",
  translations?: ThemeSwitcherMessageTranslations,
) => ({
  ...(locale.startsWith("fr") ? defaults.fr : defaults.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});
export const ThemeSwitcherMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Picked: { value: ThemeSchema },
}).annotate({ identifier: "ThemeSwitcherMessage" });
const Events = UiSchema.TaggedEnum({
  ThemeChanged: { value: ThemeSchema },
}).annotate({ identifier: "ThemeSwitcherEvents" });
export const themeSwitcherOptions = {
  name: "ThemeSwitcher",
  props: ThemeSwitcherPropsSchema,
  model: Schema.Boolean,
  message: ThemeSwitcherMessage,
  events: Events,
  restore: false,
} as const;
type Message = typeof ThemeSwitcherMessage.Type;
type Event = typeof Events.Type;
type Props = typeof ThemeSwitcherPropsSchema.Type;
const update: (
  context: Component.Update<boolean, Message, Event, Props>,
  message: Message,
) => boolean | Component.Step<boolean, Message, Event> = Component.define(
  themeSwitcherOptions,
).update({
  Opened: () => true,
  Closed: () => false,
  Picked: ($, { value }) =>
    ($.props.options ?? themes).includes(value)
      ? $.set(false).emit(Events.ThemeChanged({ value }))
      : $.model,
});

export const themeSwitcherBehaviours = {
  init: () => false,
  update,
};
