import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { PaginationPropsSchema, type PaginationLabels } from "./schema";

export const PaginationMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  PageRequested: { page: Schema.Int },
  SizeRequested: { pageSize: Schema.Int },
}).annotate({ identifier: "PaginationMessage" });

export const PaginationEvents = UiSchema.TaggedEnum({
  PageChanged: { page: Schema.Int },
  PageSizeChanged: { pageSize: Schema.Int },
}).annotate({ identifier: "PaginationEvents" });

export const paginationOptions = {
  name: "Pagination",
  props: PaginationPropsSchema,
  model: Schema.Boolean,
  message: PaginationMessage,
  events: PaginationEvents,
  restore: false,
} as const;

const update: (
  context: Component.Update<
    boolean,
    typeof PaginationMessage.Type,
    typeof PaginationEvents.Type,
    typeof PaginationPropsSchema.Type
  >,
  message: typeof PaginationMessage.Type,
) =>
  | boolean
  | Component.Step<
      boolean,
      typeof PaginationMessage.Type,
      typeof PaginationEvents.Type
    > = Component.define(paginationOptions).update({
  Opened: () => true,
  Closed: () => false,
  PageRequested: ($, { page }) =>
    $.set($.model).emit(PaginationEvents.PageChanged({ page })),
  SizeRequested: ($, { pageSize }) =>
    $.set(false).emit(PaginationEvents.PageSizeChanged({ pageSize })),
});

export const paginationBehaviours = {
  init: () => false,
  update,
};

export type PaginationMessages = PaginationLabels & {
  results: (count: number) => string;
  selectedOf: (selected: number, total: number) => string;
  pageOf: (page: number, total: number) => string;
};

export type PaginationMessageTranslations = Partial<
  Record<string, Partial<PaginationMessages>>
>;

const messages = {
  en: {
    pageSize: "Page size",
    results: (count: number) => `${count} results`,
    selectedOf: (selected: number, total: number) => `${selected} of ${total}`,
    pageOf: (page: number, total: number) => `Page ${page} of ${total}`,
    goToFirstPage: "Go to first page",
    goToPreviousPage: "Go to previous page",
    goToNextPage: "Go to next page",
    goToLastPage: "Go to last page",
  },
  fr: {
    pageSize: "Taille de la page",
    results: (count: number) => `${count} résultats`,
    selectedOf: (selected: number, total: number) => `${selected} sur ${total}`,
    pageOf: (page: number, total: number) => `Page ${page} sur ${total}`,
    goToFirstPage: "Aller à la première page",
    goToPreviousPage: "Aller à la page précédente",
    goToNextPage: "Aller à la page suivante",
    goToLastPage: "Aller à la dernière page",
  },
} satisfies Record<"en" | "fr", PaginationMessages>;

export const paginationMessages = (
  locale = "en",
  translations?: PaginationMessageTranslations,
) => ({
  ...(locale.startsWith("fr") ? messages.fr : messages.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

export const defaultPageSizes = [20, 50, 100] as const;

export const paginationPageLabel = (
  page: number,
  pageCount: number,
  pageOf: PaginationMessages["pageOf"],
) => (pageCount > 0 ? pageOf(page + 1, pageCount) : undefined);

export const paginationNavigation = (page: number, pageCount: number) =>
  ({
    goToFirstPage: {
      page: 0,
      disabled: pageCount <= 0 || page <= 0,
      edge: true,
    },
    goToPreviousPage: {
      page: page - 1,
      disabled: pageCount <= 0 || page <= 0,
      edge: false,
    },
    goToNextPage: {
      page: page + 1,
      disabled: pageCount <= 0 || page + 1 >= pageCount,
      edge: false,
    },
    goToLastPage: {
      page: pageCount - 1,
      disabled: pageCount <= 0 || page + 1 >= pageCount,
      edge: true,
    },
  }) as const;
