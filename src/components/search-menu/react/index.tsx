import { SearchIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { Component, View } from "effect/ui";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  resolveSearchMenuClasses,
  searchMenuDialogPadding,
  searchMenuShortcutClass,
} from "../classes";
import {
  SearchMenuMessage as Message,
  searchMenuBehaviours,
  searchMenuMessages,
  searchMenuStateOptions,
} from "../index";
import type {
  SearchMenuProps as SharedProps,
  SearchMenuItem as SharedItem,
  SearchMenuGroup as SharedGroup,
} from "../schema";
export type {
  SearchMenuMessages,
  SearchMenuMessageTranslations,
} from "../schema";

const SearchModel = Component.define(searchMenuStateOptions).make({
  ...searchMenuBehaviours,
  view: () => View.text(""),
});

export type SearchMenuItem = Omit<SharedItem, "keywords"> & {
  keywords?: string[];
  icon?: ReactNode;
  onSelect?: () => void;
};

export type SearchMenuGroup = Omit<SharedGroup, "items"> & {
  items: SearchMenuItem[];
};

export type SearchMenuProps = Omit<SharedProps, "groups"> & {
  groups: SearchMenuGroup[];
  onOpenChange?: (open: boolean) => void;
  onCloseComplete?: () => void;
  onSelect?: (item: SearchMenuItem) => void;
  onQueryChange?: (query: string) => void;
};

export function SearchMenu({
  classes: classOverrides,
  groups: resultGroups,
  locale: localeOverride,
  title,
  description,
  placeholder,
  inputPlaceholder,
  emptyMessage,
  messages,
  shortcutLabel = "⌘K",
  enableShortcut = true,
  shortcutScope = "document",
  className,
  open,
  onOpenChange,
  onCloseComplete,
  onSelect,
  query,
  onQueryChange,
  shouldFilter,
  loading = false,
}: SearchMenuProps) {
  const searchMenuClasses = resolveSearchMenuClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const labels = searchMenuMessages(locale, messages);
  const resolvedTitle = title ?? labels.title;
  const resolvedDescription = description ?? labels.description;
  const resolvedPlaceholder = placeholder ?? labels.placeholder;
  const resolvedInputPlaceholder = inputPlaceholder ?? labels.inputPlaceholder;
  const resolvedEmptyMessage = emptyMessage ?? labels.emptyMessage;
  const groups = loading ? [] : resultGroups;
  // React elements in the result list belong to the view, not the model.
  const { model, send } = React.useView(SearchModel, { open, query });
  const isOpen = open ?? model.open;
  const searchQuery = query ?? model.query;
  const externalGroups = shouldFilter === false ? groups : undefined;
  const [selection, setSelection] = useState<{
    groups: SearchMenuGroup[];
    query: string;
    value: string;
  }>();
  const externalItems = externalGroups?.flatMap(({ items }) =>
    items.filter(({ disabled }) => !disabled),
  );
  // cmdk may retain a stale selection when a caller replaces its result list.
  const selectedValue =
    selection?.groups === externalGroups &&
    selection?.query === searchQuery &&
    externalItems?.some(({ label }) => label.trim() === selection?.value)
      ? selection.value
      : (externalItems?.[0]?.label.trim() ?? "");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const setQuery = (value: string) => {
    if (query === undefined) send(Message.SetQuery({ query: value }));
    onQueryChange?.(value);
  };

  useEffect(() => {
    const list = listRef.current;
    if (!isOpen || !list) return;

    // Run after cmdk has finished scrolling its newly selected item into view.
    const frame = requestAnimationFrame(() => {
      list.scrollTop = 0;
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, searchQuery, externalGroups]);

  const setOpen = useCallback(
    (value: boolean) => {
      if (open === undefined) send(Message.SetOpen({ open: value }));
      onOpenChange?.(value);
    },
    [open, onOpenChange, send],
  );

  useEffect(() => {
    if (!enableShortcut || shortcutScope !== "document") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key.toLowerCase() !== "k") return;
      if (!event.metaKey && !event.ctrlKey) return;

      event.preventDefault();
      setOpen(!isOpen);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enableShortcut, shortcutScope, isOpen, setOpen]);

  return (
    <>
      <Button
        aria-label={resolvedPlaceholder}
        type="button"
        variant="outline"
        size="icon"
        className={cn(
          "sm:h-9 sm:w-64 sm:justify-start sm:gap-2.5 sm:px-2.5 sm:font-normal",
          className,
        )}
        onClick={() => setOpen(true)}
        onKeyDown={
          enableShortcut && shortcutScope === "trigger"
            ? (event) => {
                if (
                  event.key.toLowerCase() !== "k" ||
                  !(event.metaKey || event.ctrlKey)
                )
                  return;
                event.preventDefault();
                setOpen(!isOpen);
              }
            : undefined
        }
      >
        <SearchIcon className="size-4 shrink-0" />
        <span className="text-muted-foreground hidden min-w-0 flex-1 truncate text-left font-normal sm:block">
          {resolvedPlaceholder}
        </span>
        {enableShortcut ? (
          <kbd className={searchMenuShortcutClass}>{shortcutLabel}</kbd>
        ) : null}
      </Button>
      <CommandDialog
        open={isOpen}
        onOpenChange={setOpen}
        onOpenChangeComplete={(open) => {
          if (open) return;
          send(Message.Reset());
          setSelection(undefined);
          onCloseComplete?.();
        }}
        title={resolvedTitle}
        description={resolvedDescription}
        className={`${searchMenuDialogPadding} [&>[data-slot=dialog-close]]:hidden`}
      >
        <Command
          {...(shouldFilter === undefined ? {} : { shouldFilter })}
          {...(externalGroups && {
            value: selectedValue,
            onValueChange: (value: string) =>
              setSelection({
                groups: externalGroups,
                query: searchQuery,
                value,
              }),
          })}
        >
          <div
            className={cn(
              "relative",
              searchQuery && "[&_[data-slot=command-input-wrapper]>div]:pr-10",
            )}
          >
            <CommandInput
              ref={inputRef}
              placeholder={resolvedInputPlaceholder}
              value={searchQuery}
              onValueChange={setQuery}
            />
            {searchQuery && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={labels.clearSearch}
                className="absolute end-2 top-[calc(50%+2px)] -translate-y-1/2"
                onKeyDown={(event) => {
                  // Let Enter activate the button rather than select a result.
                  if (event.key === "Enter") event.stopPropagation();
                }}
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
              >
                <XIcon />
              </Button>
            )}
          </div>
          <CommandList ref={listRef}>
            {loading ? (
              <Loading
                className="py-6"
                label={labels.loadingMessage}
                locale={locale}
              />
            ) : (
              <CommandEmpty>{resolvedEmptyMessage}</CommandEmpty>
            )}
            {groups.map((group) => (
              <CommandGroup heading={group.heading} key={group.heading}>
                {group.items.map((item) => (
                  <CommandItem
                    key={item.id}
                    className="data-[selected=false]:!text-foreground data-[selected=true]:bg-muted data-[selected=true]:text-foreground gap-3 py-2 data-[selected=false]:!bg-transparent"
                    value={item.label}
                    {...(item.keywords ? { keywords: item.keywords } : {})}
                    onSelect={() => {
                      setOpen(false);
                      item.onSelect?.();
                      onSelect?.(item);
                    }}
                    {...(item.disabled === undefined
                      ? {}
                      : { disabled: item.disabled })}
                  >
                    {item.icon ? (
                      <div className="text-muted-foreground bg-background group-data-[selected=true]/command-item:bg-background flex size-8 shrink-0 items-center justify-center rounded-md border">
                        {item.icon}
                      </div>
                    ) : null}
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className={searchMenuClasses.resultTitle}>
                        {item.label}
                      </span>
                      {item.description ? (
                        <span className={searchMenuClasses.resultDescription}>
                          {item.description}
                        </span>
                      ) : null}
                    </div>
                    {item.shortcut ? (
                      <CommandShortcut>{item.shortcut}</CommandShortcut>
                    ) : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
