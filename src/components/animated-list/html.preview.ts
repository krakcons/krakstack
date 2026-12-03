import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html, HtmlCommand } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AnimatedList } from "./html";
import {
  initialItems,
  itemClassName,
  maxItems,
  nextItem,
} from "./index.preview";

const Add = Html.ref("AnimatedListPreviewAdd", "button");
const Reverse = Html.ref("AnimatedListPreviewReverse", "button");
const Message = UiSchema.TaggedEnum({
  Added: {},
  Reversed: {},
  Removed: { item: Schema.Number },
  Reordered: { items: Schema.Array(Schema.Number) },
});

export const Preview = Html.component({
  name: "AnimatedListPreview",
  model: Schema.Struct({
    next: Schema.Number,
    items: Schema.Array(Schema.Number),
  }),
  message: Message,
}).make({
  init: () => ({ next: nextItem, items: initialItems }),
  update: {
    Added: ({ model }) =>
      model.items.length >= maxItems
        ? model
        : { next: model.next + 1, items: [...model.items, model.next] },
    Reversed: ($) => $.evolve({ items: [...$.model.items].reverse() }),
    Removed: ($, { item }) =>
      $.evolve({ items: $.model.items.filter((value) => value !== item) }).run(
        HtmlCommand.focus(
          $.model.items.length >= maxItems ? Reverse : Add,
          () => Component.noop,
        ),
      ),
    Reordered: ($, { items }) => $.evolve({ items }),
  },
  view: (h, { items }) =>
    h.div.class("grid gap-4").children(
      h.div.class("flex flex-wrap gap-2").children(
        Button(h, {
          variant: "outline",
          props: { disabled: items.length >= maxItems },
          onPress: Message.Added(),
        })
          .ref(Add)
          .children(m.interactions_add_item()),
        Button(h, {
          variant: "outline",
          props: { disabled: items.length < 2 },
          onPress: Message.Reversed(),
        })
          .ref(Reverse)
          .children(m.interactions_reverse_items()),
      ),
      AnimatedList(h, {
        props: {
          items: items.map((item) => ({
            key: String(item),
            label: m.interactions_item({ count: item }),
          })),
          locale: getLocale(),
          label: m.interactions_example_list(),
          itemClassName,
        },
        onReorder: (next) =>
          Message.Reordered({ items: next.map(({ key }) => Number(key)) }),
        renderItem: ({ key, label }) => [
          h.span.class("min-w-0 flex-1 text-sm").children(label),
          Button(h, {
            variant: "ghost",
            size: "sm",
            onPress: Message.Removed({ item: Number(key) }),
          })
            .attr(
              "aria-label",
              m.interactions_remove_item({ count: Number(key) }),
            )
            .children(m.interactions_remove()),
        ],
      }),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_reorder_help()),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_motion_help()),
    ),
});
