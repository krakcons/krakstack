import { Effect, Queue, Schema, Stream } from "effect";
import { Component, Mount, type View } from "effect/ui";
import { Html } from "effect/ui/html";
import { GripVertical } from "lucide";
import { createLucideIcon } from "@/lib/lucide-effect";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  AnimatedListEvent,
  AnimatedListMessage,
  animatedListBehaviours,
  animatedListCopy,
  animatedListOptions,
  listAnnouncement,
  listMove,
  reorderTarget,
  retainedRows,
  updateAnimatedList,
} from "./index";
import type { AnimatedListModelProps, AnimatedListRow } from "./schema";

export type {
  AnimatedListModelProps as AnimatedListProps,
  AnimatedListRow,
} from "./schema";

const Grip = createLucideIcon(GripVertical);
const query = "(prefers-reduced-motion: reduce)";
const easing = "cubic-bezier(0.2, 0, 0, 1)";
const durationOf = (duration: number) =>
  globalThis.matchMedia?.(query).matches || !Number.isFinite(duration)
    ? 0
    : Math.max(0, duration);

const AnimateRow = Mount.makeStream(
  "AnimatedList/AnimateRow",
  {
    args: {
      key: Schema.String,
      present: Schema.Boolean,
      duration: Schema.Number,
    },
  },
  (element: HTMLLIElement, initial, changes) =>
    Stream.callback<typeof AnimatedListMessage.Type>((queue) =>
      Effect.gen(function* () {
        let animation: Animation | undefined;
        let present = true;
        const motion = globalThis.matchMedia?.(query);
        const stop = () => {
          if (!animation) return;
          animation.onfinish = null;
          animation.cancel();
          animation = undefined;
        };
        const settle = () => {
          stop();
          if (!present)
            Queue.offerUnsafe(
              queue,
              AnimatedListMessage.Exited({ key: initial.key }),
            );
        };
        const update = (args: typeof initial) => {
          if (args.present === present) return;
          present = args.present;
          const opacity = animation
            ? getComputedStyle(element).opacity
            : present
              ? 0
              : 1;
          stop();
          const duration = durationOf(args.duration);
          if (!element.animate || !duration) return settle();
          animation = element.animate(
            [{ opacity }, { opacity: present ? 1 : 0 }],
            { duration, easing },
          );
          animation.onfinish = settle;
        };
        const onMotion = () => {
          if (motion?.matches && animation) settle();
        };
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            motion?.addEventListener("change", onMotion);
          }),
          () =>
            Effect.sync(() => {
              motion?.removeEventListener("change", onMotion);
              stop();
            }),
        );
        update(initial);
        yield* Stream.runForEach(changes, (args) =>
          Effect.sync(() => update(args)),
        );
      }),
    ),
);

const TrackList = Mount.makeStream(
  "AnimatedList/TrackList",
  {
    args: {
      keys: Schema.Array(Schema.String),
      duration: Schema.Number,
      overflow: Schema.Number,
      enabled: Schema.Boolean,
    },
  },
  (list: HTMLUListElement, initial, changes) =>
    Stream.callback<typeof AnimatedListMessage.Type>((queue) =>
      Effect.gen(function* () {
        let options = initial;
        const rows = () =>
          Array.from(list.children).filter(
            (child) => child instanceof HTMLLIElement,
          );
        let positions = new Map(rows().map((row) => [row, row.offsetTop]));
        const animations = new Map<HTMLLIElement, Animation>();
        let drag:
          | {
              row: HTMLLIElement;
              key: string;
              pointer: number;
              start: number;
              y: number;
              grab: number;
              active: boolean;
            }
          | undefined;
        const end = () => {
          if (!drag) return;
          const { row, pointer } = drag;
          drag = undefined;
          row.style.translate = "";
          row.style.zIndex = "";
          row.removeAttribute("data-dragging");
          if (list.hasPointerCapture?.(pointer))
            list.releasePointerCapture(pointer);
        };
        const updateDrag = () => {
          if (!drag?.active) return;
          const bounds = list.getBoundingClientRect();
          const top = bounds.top + list.clientTop - list.scrollTop;
          const { row, key, y, grab } = drag;
          const allowance = Math.max(0, options.overflow);
          const desired = Math.max(
            bounds.top - allowance,
            Math.min(bounds.bottom - row.offsetHeight + allowance, y - grab),
          );
          row.style.translate = `0 ${desired - top - row.offsetTop}px`;
          const items = rows().filter(
            (row) => !row.inert && row.getAttribute("aria-hidden") !== "true",
          );
          const from = items.indexOf(row);
          let to = from;
          for (const [index, item] of items.entries()) {
            const middle = top + item.offsetTop + item.offsetHeight / 2;
            if (index < from && desired < middle) {
              to = index;
              break;
            }
            if (index > from && desired + row.offsetHeight > middle) to = index;
          }
          if (from >= 0 && to !== from)
            Queue.offerUnsafe(queue, AnimatedListMessage.Moved({ key, to }));
        };
        const down = (event: PointerEvent) => {
          if (
            !options.enabled ||
            drag ||
            event.button !== 0 ||
            !(event.target instanceof Element)
          )
            return;
          const handle = event.target.closest<HTMLButtonElement>(
            "[data-slot=animated-list-handle]",
          );
          const row = handle?.parentElement;
          const key = row?.dataset.motionKey;
          if (
            !handle ||
            handle.disabled ||
            !(row instanceof HTMLLIElement) ||
            row.parentElement !== list ||
            key === undefined
          )
            return;
          list.setPointerCapture?.(event.pointerId);
          drag = {
            row,
            key,
            pointer: event.pointerId,
            start: event.clientY,
            y: event.clientY,
            grab: event.clientY - row.getBoundingClientRect().top,
            active: false,
          };
        };
        const move = (event: PointerEvent) => {
          if (!drag || drag.pointer !== event.pointerId) return;
          drag.y = event.clientY;
          if (!drag.active && Math.abs(drag.y - drag.start) < 4) return;
          drag.active = true;
          drag.row.dataset.dragging = "";
          drag.row.style.zIndex = "1";
          updateDrag();
        };
        const stop = (event: PointerEvent) => {
          if (drag?.pointer === event.pointerId) end();
        };
        const motion = globalThis.matchMedia?.(query);
        const cancelAnimations = () => {
          for (const animation of animations.values()) animation.cancel();
          animations.clear();
        };
        const onMotion = () => {
          if (motion?.matches) cancelAnimations();
        };
        const sync = (args: typeof initial) => {
          options = args;
          if (!args.enabled || (drag && !args.keys.includes(`+${drag.key}`)))
            end();
          const duration = durationOf(args.duration);
          const next = new Map(rows().map((row) => [row, row.offsetTop]));
          for (const [row, position] of next) {
            const old = positions.get(row);
            if (
              old === position ||
              row === drag?.row ||
              !duration ||
              !row.animate
            )
              continue;
            const transform = getComputedStyle(row).transform;
            const interrupted =
              transform === "none" || !globalThis.DOMMatrixReadOnly
                ? 0
                : new DOMMatrixReadOnly(transform).m42;
            animations.get(row)?.cancel();
            const animation = row.animate(
              old === undefined
                ? [{ opacity: 0 }, { opacity: 1 }]
                : [
                    {
                      transform: `translateY(${old - position + interrupted}px)`,
                    },
                    { transform: "none" },
                  ],
              { duration, easing },
            );
            animations.set(row, animation);
            animation.onfinish = () => {
              if (animations.get(row) === animation) animations.delete(row);
            };
          }
          for (const [row, animation] of animations) {
            if (!next.has(row)) {
              animation.cancel();
              animations.delete(row);
            }
          }
          positions = next;
          updateDrag();
        };
        const listeners = new AbortController();
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            const { signal } = listeners;
            list.addEventListener("pointerdown", down, { signal });
            document.addEventListener("pointermove", move, { signal });
            document.addEventListener("pointerup", stop, { signal });
            document.addEventListener("pointercancel", stop, { signal });
            document.addEventListener("lostpointercapture", stop, { signal });
            document.addEventListener("scroll", updateDrag, {
              capture: true,
              signal,
            });
            window.addEventListener("resize", end, { signal });
            motion?.addEventListener("change", onMotion);
          }),
          () =>
            Effect.sync(() => {
              listeners.abort();
              motion?.removeEventListener("change", onMotion);
              cancelAnimations();
              end();
            }),
        );
        yield* Stream.runForEach(changes, (args) =>
          Effect.sync(() => sync(args)),
        );
      }),
    ),
);

const options = {
  ...animatedListOptions,
  events: AnimatedListEvent,
  reads: { localeConfig: krakstackLocaleRead },
} as const;

const List = Html.component(options).make({
  ...animatedListBehaviours,
  init: ({ props }) => ({
    lastItems: props.items,
    rows: props.items,
    announcedKey: null,
  }),
  update: Component.define(options).update(($, message) => {
    const next = updateAnimatedList($, message);
    const move =
      message._tag === "Moved" && listMove($.props, message.key, message.to);
    return move ? $.set(next).emit(AnimatedListEvent.Reordered(move)) : next;
  }),
  parts: (p, model) => {
    const { items, reorderable, duration = 180, dragOverflow = 12 } = p.props;
    const copy = animatedListCopy(
      p.props.locale ?? p.reads.localeConfig?.locale ?? "en",
      p.props.messages,
    );
    const rows = retainedRows(items, model.rows);
    const instructions = p.id("instructions");
    return {
      rows,
      instructions,
      copy,
      announcement: listAnnouncement(items, model.announcedKey, copy),
      list: p.part("ul", (b) =>
        b
          .class("relative grid gap-3", p.props.className)
          .attrs({ "data-slot": "animated-list", "aria-label": p.props.label })
          .onMount(
            TrackList({
              keys: rows.map(
                (row) =>
                  `${items.some((item) => item.key === row.key) ? "+" : "-"}${row.key}`,
              ),
              duration,
              overflow: dragOverflow,
              enabled: !!reorderable && items.length >= 2,
            }),
          ),
      ),
      row: p.part("li", (b, row: AnimatedListRow) => {
        const present = items.some((item) => item.key === row.key);
        return b
          .class("relative", p.props.itemClassName)
          .attrs({
            inert: present ? undefined : "",
            "data-slot": "animated-list-item",
            "data-motion-key": row.key,
            "aria-hidden": present ? undefined : "true",
          })
          .onMount(AnimateRow({ key: row.key, present, duration }));
      }),
      handle: p.part("button", (b, { key, label }: AnimatedListRow) => {
        const index = items.findIndex((item) => item.key === key);
        return b
          .attrs({
            type: "button",
            disabled: items.length < 2 || index < 0 ? "" : undefined,
            "data-slot": "animated-list-handle",
            "aria-label": `${copy.reorder}: ${label ?? key}`,
            "aria-describedby": instructions,
          })
          .class(
            "text-muted-foreground focus-visible:ring-ring inline-flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md outline-none select-none focus-visible:ring-2 active:cursor-grabbing disabled:cursor-default disabled:opacity-50",
          )
          .on(
            "keydown",
            (event) => {
              if (
                event.alt ||
                event.ctrl ||
                event.meta ||
                event.shift ||
                event.composing
              )
                return;
              const to = reorderTarget(event.key, index, items.length);
              return to === undefined
                ? undefined
                : AnimatedListMessage.Moved({ key, to });
            },
            { preventDefault: true },
          );
      }),
    };
  },
});

/** Controlled keyed rows. A removed descriptor stays available to `renderItem` until its exit ends. */
export const AnimatedList = <Msg, R>(
  h: Html.H<Msg>,
  options: {
    key?: string;
    props: AnimatedListModelProps;
    renderItem: (row: AnimatedListRow) => View.Input<Msg, R>;
    onReorder?: (items: readonly AnimatedListRow[]) => Msg;
  },
) =>
  List<Msg, R>(h, {
    key: options.key,
    props: { ...options.props, reorderable: !!options.onReorder },
    onEmit: options.onReorder
      ? ({ items }) => options.onReorder?.(items)
      : undefined,
    view: (parts) =>
      h.div.children(
        parts
          .list(h.ul)
          .children(
            parts.rows.map((row) =>
              parts
                .row(h.li.key(row.key), row)
                .children(
                  options.onReorder &&
                    parts.handle(h.button, row).children(Grip(h, { size: 16 })),
                  options.renderItem(row),
                ),
            ),
          ),
        options.onReorder &&
          h.p
            .attr("id", parts.instructions)
            .class("sr-only")
            .children(parts.copy.instructions),
        options.onReorder &&
          h.p
            .class("sr-only")
            .attrs({
              role: "status",
              "aria-live": "polite",
              "aria-atomic": "true",
            })
            .children(parts.announcement),
      ),
  });
