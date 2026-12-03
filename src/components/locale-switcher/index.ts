import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  LocaleSwitcherPropsSchema,
  type LocaleSwitcherMessageTranslations,
} from "./schema";

export const locales = ["en", "fr"] as const;
const titles = { en: "Switch language", fr: "Changer de langue" };
export const localeMessages = (
  locale = "en",
  translations?: LocaleSwitcherMessageTranslations,
) => {
  const base = translations?.[locale.split("-")[0] ?? locale];
  const exact = translations?.[locale];
  return {
    title:
      exact?.title ??
      base?.title ??
      (locale.startsWith("fr") ? titles.fr : titles.en),
    localeName: (option: string) => {
      if (option === "en") return "English";
      if (option === "fr") return "Français";
      return exact?.[option] ?? base?.[option] ?? option;
    },
  };
};

export const LocaleSwitcherMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Picked: { locale: Schema.String },
}).annotate({ identifier: "LocaleSwitcherMessage" });
const Events = UiSchema.TaggedEnum({
  LocaleChanged: { locale: Schema.String },
}).annotate({ identifier: "LocaleSwitcherEvents" });
export const localeSwitcherOptions = {
  name: "LocaleSwitcher",
  props: LocaleSwitcherPropsSchema,
  model: Schema.Boolean,
  message: LocaleSwitcherMessage,
  events: Events,
  restore: false,
} as const;
type Message = typeof LocaleSwitcherMessage.Type;
type Event = typeof Events.Type;
type Props = typeof LocaleSwitcherPropsSchema.Type;
const update: (
  context: Component.Update<boolean, Message, Event, Props>,
  message: Message,
) => boolean | Component.Step<boolean, Message, Event> = Component.define(
  localeSwitcherOptions,
).update({
  Opened: () => true,
  Closed: () => false,
  Picked: ($, { locale }) =>
    $.set(false).emit(Events.LocaleChanged({ locale })),
});

export const localeSwitcherBehaviours = {
  init: () => false,
  update,
};
