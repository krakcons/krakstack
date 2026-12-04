import { Schema } from "effect";
import { Component, UiSchema, View } from "effect/ui";
import type { DocsLayoutProps } from "./schema";

export const normalizeDocsSearch = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export const matchesDocsSearch = (query: string) => {
  const terms = normalizeDocsSearch(query.trim().slice(0, 200)).split(/\s+/);
  return (searchText: string) =>
    terms.every((term) => searchText.includes(term));
};

export const docsSearchGroups = (
  groups: typeof DocsLayoutProps.Type.groups,
  query: string,
) => {
  const matches = matchesDocsSearch(query);
  return groups.map(({ label, items }) => ({
    heading: label,
    items: items
      .filter(
        (item) =>
          !item.external &&
          matches(
            item.searchText ??
              normalizeDocsSearch(`${item.label} ${item.description ?? ""}`),
          ),
      )
      .map(({ href, label, description }) => ({
        id: href,
        label,
        description,
      })),
  }));
};

export const DocsMessage = UiSchema.TaggedEnum({
  QueryChanged: { query: Schema.String },
  Closed: {},
  Selected: { href: Schema.String },
}).annotate({ identifier: "DocsLayoutMessage" });

export const docsOptions = {
  name: "DocsLayout",
  model: Schema.String,
  message: DocsMessage,
  restore: false,
} as const;

export const docsBehaviours = {
  init: () => "",
  update: (_: unknown, message: typeof DocsMessage.Type) =>
    message._tag === "QueryChanged" ? message.query : "",
};

export const DocsSearchModel = Component.define(docsOptions).make({
  ...docsBehaviours,
  view: () => View.text(""),
});
