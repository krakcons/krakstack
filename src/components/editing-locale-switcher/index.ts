import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  EditingLocaleSwitcherPropsSchema,
  type EditingLocaleSwitcherMessageTranslations,
} from "./schema";

export const editingLocales = ["en", "fr"] as const;
const defaults = {
  en: { label: "Editing", en: "English", fr: "French" },
  fr: { label: "Modification", en: "Anglais", fr: "Français" },
};

export const editingLocaleMessages = (
  locale = "en",
  translations?: EditingLocaleSwitcherMessageTranslations,
) => {
  const copy = locale.startsWith("fr") ? defaults.fr : defaults.en;
  const base = translations?.[locale.split("-")[0] ?? locale];
  const exact = translations?.[locale];
  return {
    label: exact?.label ?? base?.label ?? copy.label,
    localeName: (option: string) =>
      exact?.[option] ??
      base?.[option] ??
      (option === "en" ? copy.en : option === "fr" ? copy.fr : option),
  };
};

export const EditingLocaleSwitcherMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Picked: { value: Schema.String },
}).annotate({ identifier: "EditingLocaleSwitcherMessage" });
const Events = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "EditingLocaleSwitcherEvents" });

export const editingLocaleSwitcherOptions = {
  name: "EditingLocaleSwitcher",
  props: EditingLocaleSwitcherPropsSchema,
  model: Schema.Boolean,
  message: EditingLocaleSwitcherMessage,
  events: Events,
  restore: false,
} as const;
type Message = typeof EditingLocaleSwitcherMessage.Type;
type Event = typeof Events.Type;
type Props = typeof EditingLocaleSwitcherPropsSchema.Type;
const update: (
  context: Component.Update<boolean, Message, Event, Props>,
  message: Message,
) => boolean | Component.Step<boolean, Message, Event> = Component.define(
  editingLocaleSwitcherOptions,
).update({
  Opened: () => true,
  Closed: () => false,
  Picked: ($, { value }) => $.set(false).emit(Events.ValueChanged({ value })),
});

export const editingLocaleSwitcherBehaviours = {
  init: () => false,
  update,
};
