import { SearchIcon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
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
const messages = {
  en: {
    title: "Search",
    description: "Search for an item to open.",
    placeholder: "Search...",
    inputPlaceholder: "Search...",
    emptyMessage: "No results found.",
    clearSearch: "Clear search",
  },
  fr: {
    title: "Recherche",
    description: "Recherchez un élément à ouvrir.",
    placeholder: "Rechercher...",
    inputPlaceholder: "Rechercher...",
    emptyMessage: "Aucun résultat trouvé.",
    clearSearch: "Effacer la recherche",
  },
} as const;

export type SearchMenuMessages = Partial<
  Record<
    | "title"
    | "description"
    | "placeholder"
    | "inputPlaceholder"
    | "emptyMessage"
    | "clearSearch",
    string
  >
>;

export type SearchMenuMessageTranslations = Partial<
  Record<string, SearchMenuMessages>
>;

const searchMenuMessages = (
  locale: string,
  translations?: SearchMenuMessageTranslations,
) => ({
  ...(locale.startsWith("fr") ? messages.fr : messages.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

export type SearchMenuItem = {
  id: string;
  label: string;
  description?: string;
  keywords?: string[];
  icon?: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
};

export type SearchMenuGroup = {
  heading: string;
  items: SearchMenuItem[];
};

export type SearchMenuProps = {
  groups: SearchMenuGroup[];
  locale?: string;
  title?: string;
  description?: string;
  placeholder?: string;
  inputPlaceholder?: string;
  emptyMessage?: string;
  messages?: SearchMenuMessageTranslations;
  shortcutLabel?: string;
  enableShortcut?: boolean;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: SearchMenuItem) => void;
  query?: string;
  onQueryChange?: (query: string) => void;
  shouldFilter?: boolean;
};

export function SearchMenu({
  groups,
  locale: localeOverride,
  title,
  description,
  placeholder,
  inputPlaceholder,
  emptyMessage,
  messages,
  shortcutLabel = "⌘K",
  enableShortcut = true,
  className,
  open,
  onOpenChange,
  onSelect,
  query,
  onQueryChange,
  shouldFilter,
}: SearchMenuProps) {
  const locale = useKrakstackLocale(localeOverride);
  const labels = searchMenuMessages(locale, messages);
  const resolvedTitle = title ?? labels.title;
  const resolvedDescription = description ?? labels.description;
  const resolvedPlaceholder = placeholder ?? labels.placeholder;
  const resolvedInputPlaceholder = inputPlaceholder ?? labels.inputPlaceholder;
  const resolvedEmptyMessage = emptyMessage ?? labels.emptyMessage;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [uncontrolledQuery, setUncontrolledQuery] = useState("");
  const isControlled = open !== undefined;
  const isOpen = open ?? uncontrolledOpen;
  const searchQuery = query ?? uncontrolledQuery;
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
    if (query === undefined) setUncontrolledQuery(value);
    onQueryChange?.(value);
  };

  useEffect(() => {
    if (!isOpen) {
      setUncontrolledQuery("");
      setSelection(undefined);
    }
  }, [isOpen]);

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
      if (!isControlled) setUncontrolledOpen(value);
      onOpenChange?.(value);
    },
    [isControlled, onOpenChange],
  );

  useEffect(() => {
    if (!enableShortcut) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k") return;
      if (!event.metaKey && !event.ctrlKey) return;

      event.preventDefault();
      setOpen(!isOpen);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enableShortcut, isOpen, setOpen]);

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
      >
        <SearchIcon className="size-4 shrink-0" />
        <span className="text-muted-foreground hidden min-w-0 flex-1 truncate text-left font-normal sm:block">
          {resolvedPlaceholder}
        </span>
        {enableShortcut ? (
          <kbd className="bg-muted text-muted-foreground pointer-events-none hidden h-5 items-center rounded border px-1.5 font-mono text-[10px] font-medium sm:inline-flex">
            {shortcutLabel}
          </kbd>
        ) : null}
      </Button>
      <CommandDialog
        open={isOpen}
        onOpenChange={setOpen}
        title={resolvedTitle}
        description={resolvedDescription}
        className="[&>[data-slot=dialog-close]]:hidden"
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
                className="absolute top-1.5 right-2"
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
            <CommandEmpty>{resolvedEmptyMessage}</CommandEmpty>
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
                      <span className="truncate font-medium">{item.label}</span>
                      {item.description ? (
                        <span className="text-muted-foreground truncate text-xs">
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
