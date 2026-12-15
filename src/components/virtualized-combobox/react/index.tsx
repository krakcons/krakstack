"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Check, ChevronsUpDown, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  resolveVirtualizedComboboxClasses,
  virtualizedComboboxDetailHeight,
  virtualizedComboboxGroupHeight,
} from "../classes";
import {
  selectedLabel,
  selectionEntries,
  virtualizedComboboxMessages,
  type VirtualizedComboboxMessageTranslations,
} from "../index";
import type {
  VirtualizedComboboxSharedProps as SharedProps,
  VirtualizedComboboxOption as HtmlOption,
} from "../schema";

export { virtualizedComboboxMessages } from "../index";
export type {
  VirtualizedComboboxMessages,
  VirtualizedComboboxMessageOverrides,
  VirtualizedComboboxMessageTranslations,
} from "../index";
export type VirtualizedComboboxOption<TData = never> = Omit<
  HtmlOption<TData>,
  "icon"
> & {
  readonly icon?: ReactNode;
};

export type VirtualizedComboboxVirtualizer = ReturnType<
  typeof useVirtualizer<HTMLDivElement, Element>
>;

interface VirtualizedComboboxSharedProps<TData> extends Omit<
  SharedProps,
  "items"
> {
  emptyLabel: ReactNode;
  items: readonly VirtualizedComboboxOption<TData>[];
  /** Virtualized option height in pixels, including row padding. */
  itemHeight?: number;
  messages?: VirtualizedComboboxMessageTranslations;
  onOpenChange?: (open: boolean) => void;
  onSearchValueChange?: (value: string) => void;
  placeholder: ReactNode;
  renderItem?: (item: VirtualizedComboboxOption<TData>) => ReactNode;
  trigger?: ReactElement;
  virtualizerRef?: RefObject<VirtualizedComboboxVirtualizer | null>;
}

type VirtualizedComboboxSingleProps<TData> =
  VirtualizedComboboxSharedProps<TData> & {
    multiple?: false;
    onValueChange: (value: VirtualizedComboboxOption<TData> | null) => void;
    value: VirtualizedComboboxOption<TData> | null;
  };

type VirtualizedComboboxMultipleProps<TData> =
  VirtualizedComboboxSharedProps<TData> & {
    multiple: true;
    onValueChange: (value: VirtualizedComboboxOption<TData>[]) => void;
    value: readonly VirtualizedComboboxOption<TData>[];
  };

export type VirtualizedComboboxProps<TData = never> =
  | VirtualizedComboboxSingleProps<TData>
  | VirtualizedComboboxMultipleProps<TData>;

const optionEquals = <TData,>(
  item: VirtualizedComboboxOption<TData>,
  selected: VirtualizedComboboxOption<TData>,
) => item.value === selected.value;

const hasOptionDetails = ({
  description,
  imageSrc,
  icon,
}: VirtualizedComboboxOption<unknown>) =>
  Boolean(description || imageSrc || icon);

const VirtualizedComboboxList = <TData,>({
  classes,
  emptyLabel,
  groupSelections,
  itemHeight,
  itemIndexRef,
  locale = "en",
  messages: messageOverrides,
  renderItem,
  selectedValues,
  virtualizerRef,
}: {
  classes: SharedProps["classes"];
  emptyLabel: ReactNode;
  groupSelections: boolean;
  itemHeight?: number;
  itemIndexRef: RefObject<ReadonlyMap<number, number>>;
  locale?: string | undefined;
  messages?: VirtualizedComboboxMessageTranslations | undefined;
  renderItem?:
    ((item: VirtualizedComboboxOption<TData>) => ReactNode) | undefined;
  selectedValues: ReadonlySet<string>;
  virtualizerRef: RefObject<VirtualizedComboboxVirtualizer | null>;
}) => {
  const virtualizedComboboxClasses = resolveVirtualizedComboboxClasses(classes);
  const filteredItems =
    ComboboxPrimitive.useFilteredItems<VirtualizedComboboxOption<TData>>();
  const labels = virtualizedComboboxMessages(locale, messageOverrides);
  // A hidden list reports zero-size measurements. Do not leave a group heading
  // mounted during remote loading, or its cached size collapses the next result set.
  const entries = selectionEntries(
    filteredItems,
    selectedValues,
    groupSelections,
    labels,
  );
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const rowHeight =
    itemHeight ??
    (filteredItems.some(hasOptionDetails)
      ? virtualizedComboboxDetailHeight
      : 36);
  const virtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollRef.current,
    getItemKey: (index) => {
      const entry = entries[index];
      return entry?.kind === "group"
        ? `group-${entry.key}`
        : (entry?.item.value ?? index);
    },
    estimateSize: (index) =>
      entries[index]?.kind === "group"
        ? virtualizedComboboxGroupHeight
        : rowHeight,
    overscan: 8,
  });

  useEffect(() => {
    itemIndexRef.current = new Map(
      entries.flatMap((entry, index) =>
        entry.kind === "item" ? [[entry.index, index]] : [],
      ),
    );
  });

  useImperativeHandle(virtualizerRef, () => virtualizer, [virtualizer]);

  const handleScrollElementRef = useCallback(
    (element: HTMLDivElement | null) => {
      scrollRef.current = element;
      if (element) virtualizer.measure();
    },
    [virtualizer],
  );

  return (
    <>
      {filteredItems.length === 0 && (
        <div className="text-muted-foreground flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto py-6 text-center text-sm">
          {emptyLabel}
        </div>
      )}
      {/* Keep the list registered during empty/loading states to preserve input focus. */}
      <ComboboxPrimitive.List
        className="min-h-0 flex-1 scroll-py-1 overflow-auto overscroll-contain p-1"
        hidden={filteredItems.length === 0}
        ref={handleScrollElementRef}
        style={{
          height: Math.min(virtualizer.getTotalSize() + 8, 288),
          maxHeight: "var(--available-height)",
        }}
      >
        <div
          className="relative w-full"
          role="presentation"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualizer.getVirtualItems().map((virtualItem) => {
            const entry = entries[virtualItem.index];
            if (!entry) return null;

            const style = {
              height: virtualItem.size,
              transform: `translateY(${virtualItem.start}px)`,
            };

            if (entry.kind === "group") {
              return (
                <ComboboxPrimitive.Group className="contents" key={entry.key}>
                  <ComboboxPrimitive.GroupLabel
                    className={`absolute top-0 left-0 w-full ${virtualizedComboboxClasses.groupLabel}`}
                    data-index={virtualItem.index}
                    ref={virtualizer.measureElement}
                    style={style}
                  >
                    {entry.label}
                  </ComboboxPrimitive.GroupLabel>
                </ComboboxPrimitive.Group>
              );
            }

            const details = entry.item;
            const image =
              details.imageSrc && !failedImages.has(details.imageSrc)
                ? details.imageSrc
                : undefined;
            return (
              <ComboboxPrimitive.Item
                aria-posinset={entry.index + 1}
                aria-setsize={filteredItems.length}
                className="data-highlighted:bg-accent data-highlighted:text-accent-foreground absolute top-0 left-0 flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50"
                data-index={virtualItem.index}
                index={entry.index}
                key={entry.item.value}
                ref={virtualizer.measureElement}
                style={style}
                value={entry.item}
              >
                {renderItem?.(entry.item) ??
                  (hasOptionDetails(details) ? (
                    <span className={virtualizedComboboxClasses.itemContent}>
                      {(image || details.icon) && (
                        <span
                          aria-hidden="true"
                          className={virtualizedComboboxClasses.itemMedia}
                        >
                          {image ? (
                            <img
                              src={image}
                              alt=""
                              loading="lazy"
                              onError={() =>
                                setFailedImages((failed) =>
                                  new Set(failed).add(image),
                                )
                              }
                              className={virtualizedComboboxClasses.itemImage}
                            />
                          ) : (
                            details.icon
                          )}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block",
                            virtualizedComboboxClasses.itemLabel,
                          )}
                        >
                          {entry.item.label}
                        </span>
                        {details.description && (
                          <span
                            className={
                              virtualizedComboboxClasses.itemDescription
                            }
                          >
                            {details.description}
                          </span>
                        )}
                      </span>
                    </span>
                  ) : (
                    <span className={virtualizedComboboxClasses.itemLabel}>
                      {entry.item.label}
                    </span>
                  ))}
                <ComboboxPrimitive.ItemIndicator className="absolute right-2 flex size-4 items-center justify-center">
                  <Check />
                </ComboboxPrimitive.ItemIndicator>
              </ComboboxPrimitive.Item>
            );
          })}
        </div>
      </ComboboxPrimitive.List>
    </>
  );
};

const VirtualizedComboboxContent = <TData,>({
  classes,
  contentClassName,
  emptyLabel,
  groupSelections,
  itemHeight,
  itemIndexRef,
  locale = "en",
  messages: messageOverrides,
  renderItem,
  selectedValues,
  virtualizerRef,
}: Pick<
  VirtualizedComboboxSharedProps<TData>,
  | "classes"
  | "contentClassName"
  | "emptyLabel"
  | "itemHeight"
  | "locale"
  | "messages"
  | "renderItem"
> & {
  groupSelections: boolean;
  itemIndexRef: RefObject<ReadonlyMap<number, number>>;
  selectedValues: ReadonlySet<string>;
  virtualizerRef: RefObject<VirtualizedComboboxVirtualizer | null>;
}) => {
  const labels = virtualizedComboboxMessages(locale, messageOverrides);

  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        align="start"
        className="isolate z-50"
        side="bottom"
        sideOffset={6}
      >
        <ComboboxPrimitive.Popup
          className={cn(
            "bg-popover text-popover-foreground ring-foreground/10 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-in-95 relative flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-0 origin-(--transform-origin) flex-col overflow-hidden rounded-md shadow-md ring-1 duration-100",
            contentClassName,
          )}
        >
          <div className="min-w-0 shrink-0 p-1 pb-0">
            <InputGroup className="border-input/30 bg-input/30 h-8 w-full min-w-0 shadow-none">
              <ComboboxPrimitive.Input
                placeholder={labels.search}
                render={<InputGroupInput />}
              />
            </InputGroup>
          </div>
          <VirtualizedComboboxList
            classes={classes}
            emptyLabel={emptyLabel}
            groupSelections={groupSelections}
            itemHeight={itemHeight}
            itemIndexRef={itemIndexRef}
            locale={locale}
            messages={messageOverrides}
            renderItem={renderItem}
            selectedValues={selectedValues}
            virtualizerRef={virtualizerRef}
          />
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
};

const defaultTrigger = (
  ariaLabel: string,
  ariaInvalid: boolean | undefined,
  disabled: boolean | undefined,
  label: ReactNode,
  triggerId: string | undefined,
) => (
  <Button
    aria-label={ariaLabel}
    aria-invalid={ariaInvalid}
    className="w-full max-w-full min-w-0 justify-between overflow-hidden"
    disabled={disabled}
    id={triggerId}
    type="button"
    variant="outline"
  >
    <span className="min-w-0 flex-1 truncate pr-7 text-left">{label}</span>
    <ChevronsUpDown className="text-muted-foreground shrink-0 opacity-70" />
  </Button>
);

const defaultClear = (label: string) => (
  <ComboboxPrimitive.Clear
    aria-label={label}
    className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute top-1/2 right-7 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-sm outline-none focus-visible:border focus-visible:ring-3"
    type="button"
  >
    <X className="size-3.5" />
  </ComboboxPrimitive.Clear>
);

const useComboboxVirtualizerRef = (
  providedRef?: RefObject<VirtualizedComboboxVirtualizer | null>,
) => {
  const localRef = useRef<VirtualizedComboboxVirtualizer | null>(null);
  return providedRef ?? localRef;
};

const VirtualizedComboboxSingle = <TData,>(
  props: VirtualizedComboboxSingleProps<TData>,
) => {
  const virtualizerRef = useComboboxVirtualizerRef(props.virtualizerRef);
  const itemIndexRef = useRef<ReadonlyMap<number, number>>(new Map());
  const labels = virtualizedComboboxMessages(
    props.locale ?? "en",
    props.messages,
  );
  return (
    <ComboboxPrimitive.Root<VirtualizedComboboxOption<TData>>
      disabled={props.disabled}
      inputValue={props.searchValue}
      items={[...props.items]}
      itemToStringLabel={(item) => item.label}
      isItemEqualToValue={optionEquals}
      onInputValueChange={(value) => props.onSearchValueChange?.(value)}
      onItemHighlighted={(_, { index, reason }) => {
        if (reason === "keyboard" && index >= 0) {
          virtualizerRef.current?.scrollToIndex(
            itemIndexRef.current.get(index) ?? index,
            { align: "auto" },
          );
        }
      }}
      onOpenChange={(open) => props.onOpenChange?.(open)}
      onValueChange={(value) => props.onValueChange(value)}
      open={props.open}
      value={props.value}
      virtualized
    >
      <div className="relative">
        <ComboboxPrimitive.Trigger
          render={
            props.trigger ??
            defaultTrigger(
              props.ariaLabel,
              props.ariaInvalid,
              props.disabled,
              selectedLabel(props.value, props.placeholder),
              props.triggerId,
            )
          }
        />
        {props.trigger ? null : defaultClear(labels.clear)}
      </div>
      <VirtualizedComboboxContent
        {...props}
        groupSelections={false}
        itemIndexRef={itemIndexRef}
        selectedValues={new Set(props.value ? [props.value.value] : [])}
        virtualizerRef={virtualizerRef}
      />
    </ComboboxPrimitive.Root>
  );
};

const VirtualizedComboboxMultiple = <TData,>(
  props: VirtualizedComboboxMultipleProps<TData>,
) => {
  const virtualizerRef = useComboboxVirtualizerRef(props.virtualizerRef);
  const itemIndexRef = useRef<ReadonlyMap<number, number>>(new Map());
  const labels = virtualizedComboboxMessages(
    props.locale ?? "en",
    props.messages,
  );
  return (
    <ComboboxPrimitive.Root<VirtualizedComboboxOption<TData>, true>
      disabled={props.disabled}
      inputValue={props.searchValue}
      items={[...props.items]}
      itemToStringLabel={(item) => item.label}
      isItemEqualToValue={optionEquals}
      multiple
      onInputValueChange={(value) => props.onSearchValueChange?.(value)}
      onItemHighlighted={(_, { index, reason }) => {
        if (reason === "keyboard" && index >= 0) {
          virtualizerRef.current?.scrollToIndex(
            itemIndexRef.current.get(index) ?? index,
            { align: "auto" },
          );
        }
      }}
      onOpenChange={(open) => props.onOpenChange?.(open)}
      onValueChange={(value) => props.onValueChange(value)}
      open={props.open}
      value={[...props.value]}
      virtualized
    >
      <div className="relative">
        <ComboboxPrimitive.Trigger
          render={
            props.trigger ??
            defaultTrigger(
              props.ariaLabel,
              props.ariaInvalid,
              props.disabled,
              selectedLabel(props.value, props.placeholder),
              props.triggerId,
            )
          }
        />
        {props.trigger ? null : defaultClear(labels.clear)}
      </div>
      <VirtualizedComboboxContent
        {...props}
        groupSelections
        itemIndexRef={itemIndexRef}
        selectedValues={new Set(props.value.map(({ value }) => value))}
        virtualizerRef={virtualizerRef}
      />
    </ComboboxPrimitive.Root>
  );
};

export function VirtualizedCombobox<TData = never>(
  props: VirtualizedComboboxProps<TData>,
) {
  const locale = useKrakstackLocale(props.locale);
  return props.multiple ? (
    <VirtualizedComboboxMultiple {...props} locale={locale} />
  ) : (
    <VirtualizedComboboxSingle {...props} locale={locale} />
  );
}
