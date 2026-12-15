import type { Html } from "effect/ui/html";
import {
  AnimatedList,
  type AnimatedListRow,
} from "@krak-stack/registry/animated-list/html";

export const tasks = <Msg>(
  h: Html.H<Msg>,
  items: readonly AnimatedListRow[],
  reordered: (items: readonly AnimatedListRow[]) => Msg,
) =>
  AnimatedList(h, {
    props: { items, label: "Tasks" },
    onReorder: reordered,
    renderItem: ({ key, label }) => h.span(label ?? key),
  });
