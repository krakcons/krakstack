import { Component, View } from "effect/ui";
import { Icon } from "@iconify/react";
import { ExternalLink, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VirtualizedCombobox } from "@/components/ui/virtualized-combobox";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { React } from "@/lib/effect-ui-adapter/react";
import {
  iconifyCollectionUrl,
  iconInputLabels,
  iconInputOptions,
  iconInputBehaviours,
  IconInputMessage as Message,
} from "../index";
import type { IconInputSharedProps } from "../schema";
export type { IconInputMessages, IconInputMessageTranslations } from "../index";
export type IconInputProps = IconInputSharedProps & {
  onValueChange: (value: string) => void;
};
const IconInputModel = Component.define(iconInputOptions).make({
  ...iconInputBehaviours,
  view: () => View.text(""),
});

export function IconInput({
  collection = "lucide",
  disabled,
  id,
  locale: localeOverride,
  messages,
  onValueChange,
  value,
}: IconInputProps) {
  const locale = useKrakstackLocale(localeOverride);
  const {
    model: { open: isOpen, query, results },
    send,
  } = React.useView(IconInputModel, { collection, value });
  const icons = results?.collection === collection ? results.icons : [];
  const copy = iconInputLabels(locale, messages);
  const isWaiting = query.trim() !== "" && results?.collection !== collection;

  const items = icons.map((icon) => ({ label: icon, value: icon }));
  const selectedItem = value ? { label: value, value } : null;

  return (
    <VirtualizedCombobox
      ariaLabel={copy.select}
      contentClassName="h-80 w-80"
      emptyLabel={
        isWaiting ? null : (
          <div className="text-muted-foreground flex flex-col items-center gap-2 px-3">
            <Search className="size-5" />
            <p>{query ? copy.empty : copy.searchPrompt}</p>
            <Button
              render={
                <a
                  href={iconifyCollectionUrl(collection)}
                  rel="noreferrer"
                  target="_blank"
                />
              }
              nativeButton={false}
              size="sm"
              variant="link"
            >
              {copy.browse} <ExternalLink className="inline size-3" />
            </Button>
          </div>
        )
      }
      items={items}
      locale={locale}
      messages={{
        [locale]: {
          clear: copy.clear,
          search: copy.searchPlaceholder,
          selected: copy.selected,
          selectMore: copy.selectMore,
        },
      }}
      onOpenChange={(open) => send(Message.OpenChanged({ open }))}
      open={isOpen}
      onSearchValueChange={(query) => send(Message.Searched({ query }))}
      onValueChange={(item) => {
        if (!item) return;
        onValueChange(item.value);
        send(Message.Picked({ value: item.value }));
      }}
      placeholder={copy.select}
      renderItem={(item) => (
        <>
          <Icon
            className="size-5 shrink-0"
            icon={`${collection}:${item.value}`}
          />
          <span className="truncate">{item.label}</span>
          <span className="sr-only">{copy.select}</span>
        </>
      )}
      searchValue={query}
      trigger={
        <Button
          aria-label={copy.select}
          disabled={disabled}
          id={id}
          size="icon"
          title={value}
          type="button"
          variant="outline"
        >
          <Icon className="size-5" icon={`${collection}:${value}`} />
        </Button>
      }
      value={selectedItem}
      {...(disabled === undefined ? {} : { disabled })}
    />
  );
}
