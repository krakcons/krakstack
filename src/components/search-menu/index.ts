import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  SearchMenuPropsSchema,
  type SearchMenuMessageTranslations,
  type SearchMenuProps,
} from "./schema";

const defaults = {
  en: {
    title: "Search",
    description: "Search for an item to open.",
    placeholder: "Search...",
    inputPlaceholder: "Search...",
    emptyMessage: "No results found.",
    loadingMessage: "Searching…",
    clearSearch: "Clear search",
  },
  fr: {
    title: "Recherche",
    description: "Recherchez un élément à ouvrir.",
    placeholder: "Rechercher...",
    inputPlaceholder: "Rechercher...",
    emptyMessage: "Aucun résultat trouvé.",
    loadingMessage: "Recherche en cours…",
    clearSearch: "Effacer la recherche",
  },
};
export const searchMenuMessages = (
  locale = "en",
  translations?: SearchMenuMessageTranslations,
) => ({
  ...(locale.startsWith("fr") ? defaults.fr : defaults.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

export const SearchMenuMessage = UiSchema.TaggedEnum({
  SetOpen: { open: Schema.Boolean },
  Reset: {},
  SetQuery: { query: Schema.String },
  Picked: { id: Schema.String },
}).annotate({ identifier: "SearchMenuMessage" });
export const searchMenuOptions = {
  name: "SearchMenu",
  props: SearchMenuPropsSchema,
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }).annotate(
    { identifier: "SearchMenuModel" },
  ),
  message: SearchMenuMessage,
  restore: false,
} as const;
export const searchMenuStateOptions = {
  ...searchMenuOptions,
  props: Schema.Struct({
    open: SearchMenuPropsSchema.fields.open,
    query: SearchMenuPropsSchema.fields.query,
  }).annotate({ identifier: "SearchMenuStateProps" }),
} as const;
export type SearchState = typeof searchMenuOptions.model.Type;
export const updateSearchMenu = (
  model: SearchState,
  props: Pick<SearchMenuProps, "open" | "query">,
  message: typeof SearchMenuMessage.Type,
): SearchState => {
  switch (message._tag) {
    case "SetOpen":
      return props.open === undefined
        ? { open: message.open, query: message.open ? model.query : "" }
        : model;
    case "Reset":
      return model.query === "" ? model : { ...model, query: "" };
    case "SetQuery":
      return props.query === undefined
        ? { ...model, query: message.query }
        : model;
    case "Picked":
      return props.open === undefined ? { open: false, query: "" } : model;
  }
};
type Message = typeof SearchMenuMessage.Type;
const update: (
  context: Component.Update<
    SearchState,
    Message,
    never,
    Pick<SearchMenuProps, "open" | "query">
  >,
  message: Message,
) => SearchState = Component.define(searchMenuStateOptions).update({
  SetOpen: ($, message) => updateSearchMenu($.model, $.props, message),
  Reset: ($, message) => updateSearchMenu($.model, $.props, message),
  SetQuery: ($, message) => updateSearchMenu($.model, $.props, message),
  Picked: ($, message) => updateSearchMenu($.model, $.props, message),
});

export const searchMenuBehaviours = {
  init: (): SearchState => ({ open: false, query: "" }),
  update,
};
