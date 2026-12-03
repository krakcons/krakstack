import { Schema, Stream } from "effect";
import { Component, Subscription, UiSchema } from "effect/ui";
import {
  AnimatedListModelProps,
  AnimatedListRow,
  type AnimatedListSharedProps,
} from "./schema";

const labels = {
  en: {
    reorder: "Reorder",
    instructions:
      "Drag to reorder, or use Arrow Up, Arrow Down, Home and End on the handle.",
    position: (label: string, position: number, total: number) =>
      `${label}, position ${position} of ${total}.`,
  },
  fr: {
    reorder: "Réordonner",
    instructions:
      "Faites glisser pour réordonner, ou utilisez les flèches haut et bas, Début et Fin sur la poignée.",
    position: (label: string, position: number, total: number) =>
      `${label}, position ${position} sur ${total}.`,
  },
};

export const animatedListCopy = (
  locale: string,
  messages: AnimatedListSharedProps["messages"],
) => ({
  ...(locale.startsWith("fr") ? labels.fr : labels.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const reorderTarget = (key: string, index: number, total: number) =>
  key === "Home"
    ? 0
    : key === "End"
      ? total - 1
      : key === "ArrowUp"
        ? Math.max(0, index - 1)
        : key === "ArrowDown"
          ? Math.min(total - 1, index + 1)
          : undefined;

export const moveItem = <T>(items: readonly T[], from: number, to: number) => {
  if (
    from < 0 ||
    from >= items.length ||
    to < 0 ||
    to >= items.length ||
    from === to
  )
    return;
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

export const retainedRows = (
  items: readonly AnimatedListRow[],
  previous: readonly AnimatedListRow[],
) => {
  const keys = new Set(items.map((row) => row.key));
  const next = [...items];
  previous.forEach((row, index) => {
    if (!keys.has(row.key)) next.splice(Math.min(index, next.length), 0, row);
  });
  return next;
};

export const listAnnouncement = (
  items: readonly AnimatedListRow[],
  key: string | null,
  copy: ReturnType<typeof animatedListCopy>,
) => {
  const index = items.findIndex((row) => row.key === key);
  const row = items[index];
  return row
    ? copy.position(row.label ?? row.key, index + 1, items.length)
    : "";
};

export const AnimatedListMessage = UiSchema.TaggedEnum({
  Synced: {},
  Exited: { key: Schema.String },
  Announced: { key: Schema.String },
  Moved: { key: Schema.String, to: Schema.Number },
});
export const AnimatedListEvent = UiSchema.TaggedEnum({
  Reordered: {
    from: Schema.Number,
    to: Schema.Number,
    items: Schema.Array(AnimatedListRow),
  },
});

export const animatedListOptions = {
  name: "AnimatedList",
  props: AnimatedListModelProps,
  model: Schema.Struct({
    lastItems: Schema.Array(AnimatedListRow),
    rows: Schema.Array(AnimatedListRow),
    announcedKey: Schema.NullOr(Schema.String),
  }).annotate({ identifier: "AnimatedListModel" }),
  message: AnimatedListMessage,
  restore: false,
} as const;

const Definition = Component.define(animatedListOptions);
const changed = Subscription.make(
  "animated-list/changed",
  Stream.succeed(AnimatedListMessage.Synced()),
);

export const listMove = (
  props: typeof AnimatedListModelProps.Type,
  key: string,
  to: number,
) => {
  const from = props.items.findIndex((row) => row.key === key);
  const items = props.reorderable && moveItem(props.items, from, to);
  return items ? { from, to, items } : undefined;
};

export const updateAnimatedList = (
  {
    model,
    props,
  }: {
    model: typeof animatedListOptions.model.Type;
    props: typeof AnimatedListModelProps.Type;
  },
  message: typeof AnimatedListMessage.Type,
) => {
  switch (message._tag) {
    case "Synced":
      return {
        ...model,
        lastItems: props.items,
        rows: retainedRows(props.items, model.rows),
      };
    case "Exited":
      return props.items.some((row) => row.key === message.key)
        ? model
        : {
            ...model,
            rows: model.rows.filter((row) => row.key !== message.key),
          };
    case "Announced":
      return { ...model, announcedKey: message.key };
    case "Moved":
      return listMove(props, message.key, message.to)
        ? { ...model, announcedKey: message.key }
        : model;
  }
};

type Model = typeof animatedListOptions.model.Type;
type Message = typeof AnimatedListMessage.Type;

const update: (
  context: Component.Update<Model, Message, never, AnimatedListModelProps>,
  message: Message,
) => Model = Definition.update(updateAnimatedList);

export const animatedListBehaviours = {
  init: Definition.init(({ props }) => ({
    lastItems: props.items,
    rows: props.items,
    announcedKey: null,
  })),
  update,
  subscriptions: Definition.subscriptions(({ model, props }) => [
    (props.items.length !== model.lastItems.length ||
      props.items.some(
        ({ key, label }, index) =>
          model.lastItems[index]?.key !== key ||
          model.lastItems[index]?.label !== label,
      )) &&
      changed,
  ]),
};
