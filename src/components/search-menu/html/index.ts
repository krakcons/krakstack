import { Schema } from "effect";
import { Component, Subscription, UiSchema } from "effect/ui";
import { Html, HtmlCommand } from "effect/ui/html";
import { Combobox, Dialog } from "effect/ui/kit";
import { buttonVariants } from "@/components/effectcn/button";
import {
  ComboboxEmpty,
  ComboboxItem,
  ComboboxInput,
} from "@/components/effectcn/combobox";
import {
  DialogBackdrop,
  DialogDescription,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Loading } from "@/components/loading/html";
import { Search as SearchIcon, X, createLucideIcon } from "@/lib/lucide-effect";
import {
  resolveSearchMenuClasses,
  searchMenuDialogPadding,
  searchMenuShortcutClass,
} from "../classes";
import {
  SearchMenuMessage as Message,
  searchMenuBehaviours,
  searchMenuMessages,
  searchMenuOptions,
  updateSearchMenu,
} from "../index";
import { SearchMenuItemSchema, SearchMenuPropsSchema } from "../schema";

export type {
  SearchMenuMessageTranslations,
  SearchMenuMessages,
} from "../schema";
const IconNode = Schema.mutable(
  Schema.Array(
    Schema.mutable(
      Schema.Tuple([
        Schema.String,
        Schema.Record(
          Schema.String,
          Schema.UndefinedOr(Schema.Union([Schema.String, Schema.Number])),
        ),
      ]),
    ),
  ),
);
const Item = SearchMenuItemSchema.mapFields((fields) => ({
  ...fields,
  icon: Schema.optional(IconNode),
}));
const Group = Schema.Struct({
  heading: Schema.String,
  items: Schema.Array(Item),
});
const Props = SearchMenuPropsSchema.mapFields((fields) => ({
  ...fields,
  groups: Schema.Array(Group),
}));
export type SearchMenuItem = typeof Item.Type;
export type SearchMenuGroup = typeof Group.Type;
export type SearchMenuProps = typeof Props.Type;
const Events = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  QueryChanged: { query: Schema.String },
  Selected: { id: Schema.String },
}).annotate({ identifier: "SearchMenuEvents" });
const SearchInput = Html.ref("SearchMenuInput", "input");

export const SearchMenu = Html.component({
  ...searchMenuOptions,
  props: Props,
  events: Events,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...searchMenuBehaviours,
  update: ($, message) => {
    const next = updateSearchMenu($.model, $.props, message);
    switch (message._tag) {
      case "SetOpen":
        return $.set(next).emit(Events.OpenChanged({ open: message.open }));
      case "SetQuery": {
        const updated = $.set(next).emit(
          Events.QueryChanged({ query: message.query }),
        );
        return message.query === ""
          ? updated.run(HtmlCommand.focus(SearchInput, () => Component.noop))
          : updated;
      }
      case "Picked":
        return $.set(next)
          .emit(Events.OpenChanged({ open: false }))
          .emit(Events.Selected({ id: message.id }));
      case "Reset":
        return next;
    }
  },
  subscriptions: ({ props, model }) => [
    props.enableShortcut !== false &&
      props.shortcutScope !== "trigger" &&
      Subscription.direct<boolean, typeof Message.Type>(
        "SearchMenu/shortcut",
        undefined,
        props.open ?? model.open,
        (_, controls) => {
          if (globalThis.document === undefined) return () => {};
          const onKeyDown = (event: KeyboardEvent) => {
            if (
              event.defaultPrevented ||
              event.key.toLowerCase() !== "k" ||
              !(event.metaKey || event.ctrlKey) ||
              !controls.drawn()
            )
              return;
            controls.enter((open) =>
              controls.emit(Message.SetOpen({ open: !open }), () =>
                event.preventDefault(),
              ),
            );
          };
          document.addEventListener("keydown", onKeyDown);
          return () => document.removeEventListener("keydown", onKeyDown);
        },
      ),
  ],
  view: (h, model) => {
    const searchMenuClasses = resolveSearchMenuClasses(h.props.classes);
    const props = h.props;
    const locale = props.locale ?? h.reads.localeConfig?.locale;
    const copy = searchMenuMessages(locale, props.messages);
    const placeholder = props.placeholder ?? copy.placeholder;
    const inputPlaceholder = props.inputPlaceholder ?? copy.inputPlaceholder;
    const open = props.open ?? model.open;
    const query = props.query ?? model.query;
    const trigger = h.button.class(
      buttonVariants({
        variant: "outline",
        size: "icon",
        class: `sm:h-9 sm:w-64 sm:justify-start sm:gap-2.5 sm:px-2.5 sm:font-normal ${props.className ?? ""}`,
      }),
    );
    const scopedTrigger =
      props.enableShortcut !== false && props.shortcutScope === "trigger"
        ? trigger.on(
            "keydown",
            ({ key, meta, ctrl }) =>
              key.toLowerCase() === "k" && (meta || ctrl)
                ? Message.SetOpen({ open: !open })
                : undefined,
            { preventDefault: true },
          )
        : trigger;
    const groups = props.loading ? [] : props.groups;
    const items = groups.flatMap(({ heading, items }) =>
      items.map((item) => ({
        value: item.id,
        label: item.label,
        keywords: item.keywords,
        disabled: item.disabled,
        group: heading,
      })),
    );
    return Dialog(h, {
      props: { open },
      onEmit: {
        RequestedOpen: () => Message.SetOpen({ open: true }),
        RequestedClose: () => Message.SetOpen({ open: false }),
        Settled: ({ open }) => (open ? undefined : Message.Reset()),
      },
      view: (dialog) =>
        h.div.children(
          dialog
            .trigger(scopedTrigger)
            .attr("aria-label", placeholder)
            .children(
              SearchIcon(h, { size: 16 }),
              h.span
                .class(
                  "text-muted-foreground hidden min-w-0 flex-1 truncate text-left sm:block",
                )
                .children(placeholder),
              props.enableShortcut !== false &&
                h.kbd
                  .class(searchMenuShortcutClass)
                  .children(props.shortcutLabel ?? "⌘K"),
            ),
          dialog.portal(h.div)?.children(
            DialogBackdrop(h, dialog, {
              class: "motion-reduce:transition-none",
            }),
            DialogViewport(h, dialog).children(
              DialogPopup(h, dialog, {
                class: `max-w-lg gap-0 overflow-hidden motion-reduce:transition-none ${searchMenuDialogPadding}`,
              }).children(
                DialogTitle(h, dialog, { class: "sr-only" }).children(
                  props.title ?? copy.title,
                ),
                DialogDescription(h, dialog, { class: "sr-only" }).children(
                  props.description ?? copy.description,
                ),
                Combobox(h, {
                  props: {
                    open,
                    inline: true,
                    items,
                    inputValue: query,
                    value: null,
                    autoHighlight: true,
                    filter: props.shouldFilter === false ? "none" : "contains",
                    locale,
                  },
                  onEmit: {
                    Picked: ({ value }) => {
                      const item = items.find(
                        (item) => item.value === value && !item.disabled,
                      );
                      return item && Message.Picked({ id: item.value });
                    },
                    RequestedInputValue: ({ inputValue, reason }) =>
                      reason === "item-press"
                        ? undefined
                        : Message.SetQuery({ query: inputValue }),
                    RequestedOpen: () => undefined,
                    RequestedClose: ({ reason }) =>
                      reason === "escape-key"
                        ? Message.SetOpen({ open: false })
                        : undefined,
                    Highlighted: () => undefined,
                    Settled: () => undefined,
                  },
                  view: (combo) => {
                    const visible = new Set(
                      combo.items.map(({ value }) => value),
                    );
                    return h.div.children(
                      combo
                        .inputGroup(
                          h.div.class(
                            "text-muted-foreground relative flex shrink-0 items-center border-b pl-3",
                          ),
                        )
                        .children(
                          SearchIcon(h, { size: 14 }),
                          ComboboxInput(h, combo, { class: "h-9 px-2 pr-9" })
                            .attrs({
                              placeholder: inputPlaceholder,
                              "aria-label": inputPlaceholder,
                            })
                            .ref(SearchInput),
                          query &&
                            h.button
                              .attrs({
                                type: "button",
                                "aria-label": copy.clearSearch,
                              })
                              .class(
                                buttonVariants({
                                  variant: "ghost",
                                  size: "icon-sm",
                                  class: "absolute inset-y-0 end-2 my-auto",
                                }),
                              )
                              .on("mousedown", () => undefined, {
                                preventDefault: true,
                              })
                              .on("click", Message.SetQuery({ query: "" }))
                              .children(X(h, { size: 14 })),
                        ),
                      props.loading
                        ? Loading(h, {
                            props: {
                              className: "px-3 py-5",
                              label: copy.loadingMessage,
                              locale,
                            },
                          })
                        : ComboboxEmpty(h, combo).children(
                            props.emptyMessage ?? copy.emptyMessage,
                          ),
                      combo
                        .list(h.div)
                        .class(
                          "max-h-72 min-h-0 flex-1 scroll-py-1 overflow-y-auto p-1 outline-none data-[empty]:p-0",
                        )
                        .children(
                          ...groups.map((group) => {
                            const matches = group.items.filter((item) =>
                              visible.has(item.id),
                            );
                            return (
                              matches.length > 0 &&
                              combo
                                .group({
                                  element: h.div.key(group.heading),
                                  group: group.heading,
                                })
                                .children(
                                  combo
                                    .groupLabel({
                                      element: h.div.class(
                                        "text-muted-foreground px-2 pt-1.5 pb-1 text-xs font-medium",
                                      ),
                                      group: group.heading,
                                    })
                                    .children(group.heading),
                                  ...matches.map((item) =>
                                    ComboboxItem(h, combo, {
                                      value: item.id,
                                      class: "gap-3 py-2",
                                    }).children(
                                      item.icon &&
                                        h.span
                                          .class(
                                            "text-muted-foreground bg-background flex size-8 shrink-0 items-center justify-center rounded-md border",
                                          )
                                          .children(
                                            createLucideIcon(item.icon)(h, {
                                              size: 16,
                                            }),
                                          ),
                                      h.div
                                        .class("flex min-w-0 flex-1 flex-col")
                                        .children(
                                          h.span
                                            .class(
                                              searchMenuClasses.resultTitle,
                                            )
                                            .children(item.label),
                                          item.description &&
                                            h.span
                                              .class(
                                                searchMenuClasses.resultDescription,
                                              )
                                              .children(item.description),
                                        ),
                                      item.shortcut &&
                                        h.kbd
                                          .class(
                                            "text-muted-foreground text-xs",
                                          )
                                          .children(item.shortcut),
                                    ),
                                  ),
                                )
                            );
                          }),
                        ),
                    );
                  },
                }),
              ),
            ),
          ),
        ),
    });
  },
});
