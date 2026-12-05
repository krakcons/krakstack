import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  VirtualizedComboboxPropsSchema,
  type VirtualizedComboboxLabelsSchema,
} from "./schema";

export type VirtualizedComboboxMessages = {
  -readonly [
    Key in keyof typeof VirtualizedComboboxLabelsSchema.Type
  ]-?: string;
} & {
  selected: (count: number) => string;
};

export type VirtualizedComboboxMessageOverrides =
  Partial<VirtualizedComboboxMessages>;
export type VirtualizedComboboxMessageTranslations = Partial<
  Record<string, VirtualizedComboboxMessageOverrides>
>;

const isText = Schema.is(Schema.String);

export const defaultMessages = {
  en: {
    clear: "Clear selection",
    search: "Search...",
    selected: (count: number) => `${count} selected`,
    selectMore: "Select more",
  },
  fr: {
    clear: "Effacer la sélection",
    search: "Rechercher...",
    selected: (count: number) => `${count} sélectionnés`,
    selectMore: "Sélectionner davantage",
  },
} satisfies Record<"en" | "fr", VirtualizedComboboxMessages>;

export const virtualizedComboboxMessages = (
  locale: string,
  translations?: Partial<
    Record<
      string,
      Omit<VirtualizedComboboxMessageOverrides, "selected"> & {
        selected?: string | ((count: number) => string);
      }
    >
  >,
): VirtualizedComboboxMessages => {
  const language = locale.split("-")[0];
  const labels = {
    ...defaultMessages[language === "fr" ? "fr" : "en"],
    ...translations?.[language ?? locale],
    ...translations?.[locale],
  };
  const selected = labels.selected;
  return {
    ...labels,
    selected: isText(selected)
      ? (count) => selected.replaceAll("{count}", String(count))
      : selected,
  };
};

export const selectedLabel = <TPlaceholder>(
  value: { label: string } | readonly { label: string }[] | null,
  placeholder: TPlaceholder,
) => {
  if (!value) return placeholder;
  if ("label" in value) return value.label;
  return value.length
    ? value.map(({ label }) => label).join(", ")
    : placeholder;
};

export const selectionEntries = <T extends { value: string }>(
  items: readonly T[],
  selected: ReadonlySet<string>,
  groupSelections: boolean,
  labels: Pick<VirtualizedComboboxMessages, "selected" | "selectMore">,
) => {
  const entries = items.map((item, index) => ({
    kind: "item" as const,
    item,
    index,
  }));
  if (!groupSelections || entries.length === 0) return entries;

  const chosen = entries.filter(({ item }) => selected.has(item.value));
  return [
    ...(chosen.length
      ? [
          {
            kind: "group" as const,
            key: "selected",
            label: labels.selected(selected.size),
          },
          ...chosen,
        ]
      : []),
    { kind: "group" as const, key: "available", label: labels.selectMore },
    ...entries.filter(({ item }) => !selected.has(item.value)),
  ];
};

const events = {
  OpenChanged: { open: Schema.Boolean },
  SearchChanged: { searchValue: Schema.String },
  ValueChanged: {
    value: Schema.NullOr(
      Schema.Union([Schema.String, Schema.Array(Schema.String)]),
    ),
  },
};

export const selectionId = (value: typeof events.ValueChanged.value.Type) =>
  isText(value) ? value : null;

export const selectionIds = (
  value: typeof events.ValueChanged.value.Type,
): readonly string[] => (isText(value) ? [value] : (value ?? []));

export const VirtualizedComboboxEvents = UiSchema.TaggedEnum(events).annotate({
  identifier: "VirtualizedComboboxEvents",
});

export const VirtualizedComboboxMessage = UiSchema.TaggedEnum({
  ...events,
  Highlighted: { value: Schema.String },
  ImageFailed: { src: Schema.String },
}).annotate({ identifier: "VirtualizedComboboxMessage" });

export const virtualizedComboboxOptions = {
  name: "VirtualizedCombobox",
  props: VirtualizedComboboxPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    searchValue: Schema.String,
    failedImages: Schema.Array(Schema.String),
    highlight: Schema.NullOr(
      Schema.Struct({ value: Schema.String, id: Schema.Int }),
    ),
  }).annotate({ identifier: "VirtualizedComboboxModel" }),
  message: VirtualizedComboboxMessage,
  events: VirtualizedComboboxEvents,
  restore: false,
} as const;

type Model = typeof virtualizedComboboxOptions.model.Type;
type Message = typeof VirtualizedComboboxMessage.Type;
type Event = typeof VirtualizedComboboxEvents.Type;
type Props = typeof VirtualizedComboboxPropsSchema.Type;

const update: (
  context: Component.Update<Model, Message, Event, Props>,
  message: Message,
) => Model | Component.Step<Model, Message, Event> = Component.define(
  virtualizedComboboxOptions,
).update({
  OpenChanged: ($, { open }) =>
    $.set({
      ...$.model,
      open: $.props.open === undefined ? open : $.model.open,
      highlight: open ? $.model.highlight : null,
    }).emit(VirtualizedComboboxEvents.OpenChanged({ open })),
  SearchChanged: ($, { searchValue }) =>
    $.evolve({
      searchValue:
        $.props.searchValue === undefined ? searchValue : $.model.searchValue,
      highlight: null,
    }).emit(VirtualizedComboboxEvents.SearchChanged({ searchValue })),
  ValueChanged: ($, { value }) =>
    $.set($.model).emit(VirtualizedComboboxEvents.ValueChanged({ value })),
  Highlighted: ($, { value }) =>
    $.evolve({
      highlight: { value, id: ($.model.highlight?.id ?? 0) + 1 },
    }),
  ImageFailed: ($, { src }) =>
    $.model.failedImages.includes(src)
      ? $.model
      : $.evolve({ failedImages: [...$.model.failedImages, src] }),
});

export const virtualizedComboboxBehaviours = {
  init: (): Model => ({
    open: false,
    searchValue: "",
    highlight: null,
    failedImages: [],
  }),
  update,
};
