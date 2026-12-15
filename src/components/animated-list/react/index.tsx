import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { GripVertical } from "lucide-react";
import { Component, View } from "effect/ui";
import { cn } from "cn";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  animateElement,
  useListLayout,
  useReducedMotion,
  useVerticalDrag,
} from "@/lib/krakmotion";
import { React } from "@/lib/effect-ui-adapter/react";
import { resolveAnimatedListClasses } from "../classes";
import {
  AnimatedListMessage,
  animatedListBehaviours,
  animatedListCopy,
  animatedListOptions,
  listAnnouncement,
  moveItem,
  reorderTarget,
  retainedRows,
} from "../index";
import type { AnimatedListSharedProps } from "../schema";

export type AnimatedListProps<T> = AnimatedListSharedProps & {
  items: readonly T[];
  getKey: (item: T) => string;
  children: (item: T) => ReactNode;
  onReorder?: (items: T[]) => void;
  getItemLabel?: (item: T) => string;
};

const Model = Component.define(animatedListOptions).make({
  ...animatedListBehaviours,
  view: () => View.text(""),
});

/** Stable entity keys preserve child state across inserts and reordering. */
export const AnimatedList = <T,>({
  classes: classOverrides,
  items,
  getKey,
  children,
  duration = 180,
  className,
  itemClassName,
  label,
  onReorder,
  dragOverflow = 12,
  getItemLabel,
  locale: override,
  messages,
}: AnimatedListProps<T>) => {
  const animatedListClasses = resolveAnimatedListClasses(classOverrides);
  const locale = useKrakstackLocale(override);
  const copy = animatedListCopy(locale, messages);
  const instructions = useId();
  const container = useRef<HTMLUListElement>(null);
  const descriptors = items.map((item) => ({
    key: getKey(item),
    label: getItemLabel?.(item),
  }));
  const { model, send } = React.useView(Model, {
    items: descriptors,
    reorderable: !!onReorder,
  });
  const retained = retainedRows(descriptors, model.rows);
  const current = new Map(items.map((item) => [getKey(item), { item }]));
  const [previous, setPrevious] = useState(() => ({
    items,
    rows: model.rows,
    rendered: current,
  }));
  const rendered = new Map(
    retained.flatMap(({ key }) => {
      const value = current.get(key) ?? previous.rendered.get(key);
      return value ? [[key, value] as const] : [];
    }),
  );
  if (previous.items !== items || previous.rows !== model.rows) {
    setPrevious({ items, rows: model.rows, rendered });
  }
  const committed = useRef(false);
  useEffect(() => {
    committed.current = true;
  }, []);
  useListLayout(container, duration);
  const announcement = listAnnouncement(descriptors, model.announcedKey, copy);
  const move = (key: string, target: number) => {
    const index = items.findIndex((item) => getKey(item) === key);
    const next = onReorder && moveItem(items, index, target);
    if (!next || !onReorder) return;
    send(AnimatedListMessage.Announced({ key }));
    onReorder(next);
  };
  return (
    <>
      <ul
        ref={container}
        data-slot="animated-list"
        className={cn(animatedListClasses.list, className)}
        aria-label={label}
      >
        {retained.map(({ key, label }) => {
          const value = rendered.get(key);
          if (!value) return null;
          const index = items.findIndex(
            (candidate) => getKey(candidate) === key,
          );
          return (
            <ListItem
              key={key}
              itemKey={key}
              present={current.has(key)}
              committed={committed}
              duration={duration}
              className={itemClassName}
              handleClassName={animatedListClasses.dragHandle}
              instructions={instructions}
              handleLabel={`${copy.reorder}: ${label ?? key}`}
              reorderable={!!onReorder}
              disabled={items.length < 2}
              container={container}
              dragOverflow={dragOverflow}
              onExit={() => send(AnimatedListMessage.Exited({ key }))}
              onMove={(target) => move(key, target)}
              onKeyMove={(direction) =>
                move(
                  key,
                  reorderTarget(direction, index, items.length) ?? index,
                )
              }
            >
              {children(value.item)}
            </ListItem>
          );
        })}
      </ul>
      {onReorder ? (
        <>
          <p id={instructions} className="sr-only">
            {copy.instructions}
          </p>
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="sr-only"
          >
            {announcement}
          </p>
        </>
      ) : null}
    </>
  );
};

const ListItem = ({
  itemKey,
  present,
  committed,
  duration,
  className,
  instructions,
  handleLabel,
  handleClassName,
  reorderable,
  disabled,
  container,
  dragOverflow,
  onExit,
  onMove,
  onKeyMove,
  children,
}: {
  handleClassName: string;
  itemKey: string;
  present: boolean;
  committed: RefObject<boolean>;
  duration: number;
  className?: string;
  instructions: string;
  handleLabel: string;
  reorderable: boolean;
  disabled: boolean;
  container: RefObject<HTMLUListElement | null>;
  dragOverflow: number;
  onExit: () => void;
  onMove: (target: number) => void;
  onKeyMove: (direction: "Home" | "End" | "ArrowUp" | "ArrowDown") => void;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLLIElement>(null);
  const mounted = useRef(false);
  const lastPresent = useRef(present);
  const transitioning = useRef(false);
  const exit = useEffectEvent(onExit);
  const reduced = useReducedMotion();
  const drag = useVerticalDrag({
    ref,
    container,
    enabled: reorderable && !disabled && present,
    overflow: dragOverflow,
    onMove,
  });
  useEffect(() => {
    const element = ref.current;
    const first = !mounted.current;
    mounted.current = true;
    if (!element || (first && !committed.current && present)) return;
    if (!first && lastPresent.current === present && !transitioning.current)
      return;
    lastPresent.current = present;
    transitioning.current = true;
    return animateElement(
      element,
      [{ opacity: present ? 0 : 1 }, { opacity: present ? 1 : 0 }],
      reduced ? 0 : Math.max(0, duration),
      () => {
        transitioning.current = false;
        if (!present) exit();
      },
    );
  }, [present, committed, duration, reduced]);
  return (
    <li
      ref={ref}
      data-slot="animated-list-item"
      data-motion-key={itemKey}
      className={cn("relative", className)}
      inert={!present}
      aria-hidden={!present ? true : undefined}
    >
      {reorderable ? (
        <button
          data-slot="animated-list-handle"
          type="button"
          disabled={disabled || !present}
          aria-label={handleLabel}
          aria-describedby={instructions}
          className={handleClassName}
          {...drag}
          onKeyDown={(event) => {
            if (
              event.altKey ||
              event.ctrlKey ||
              event.metaKey ||
              event.shiftKey
            )
              return;
            if (
              event.key === "ArrowUp" ||
              event.key === "ArrowDown" ||
              event.key === "Home" ||
              event.key === "End"
            ) {
              event.preventDefault();
              event.stopPropagation();
              onKeyMove(event.key);
            }
          }}
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
      ) : null}
      {children}
    </li>
  );
};
