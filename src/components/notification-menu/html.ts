import { Html } from "effect/ui/html";
import { Popover, ScrollArea, makeTabs } from "effect/ui/kit";
import {
  Archive,
  ArchiveRestore,
  Bell,
  BellDot,
  Inbox,
  TriangleAlert,
} from "lucide";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  PopoverPopup,
  PopoverPositioner,
  PopoverTitle,
} from "@/components/effectcn/popover";
import {
  ScrollAreaContent,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaViewport,
} from "@/components/effectcn/scroll-area";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  notificationArchiveInset,
  notificationRowLayout,
  resolveNotificationMenuClasses,
} from "./classes";
import {
  formatNotificationDate,
  groupNotifications,
  notificationMenuBehaviours,
  NotificationMenuMessage as Message,
  notificationMenuMessages,
  notificationMenuOptions,
} from "./index";
import { NotificationMenuTab } from "./schema";

const BellIcon = createLucideIcon(Bell);
const BellDotIcon = createLucideIcon(BellDot);
const ArchiveIcon = createLucideIcon(Archive);
const InboxIcon = createLucideIcon(Inbox);
const ArchiveTabIcon = createLucideIcon(ArchiveRestore);
const AlertIcon = createLucideIcon(TriangleAlert);
const MenuTabs = makeTabs({ value: NotificationMenuTab });
// Segmented Tabs from effectcn, using the typed Kit tabs' native parts.
const tabClass =
  "relative z-10 inline-flex h-7 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm px-3 text-[13px] font-medium whitespace-nowrap text-muted-foreground outline-offset-0 select-none transition-colors duration-150 hover:text-foreground data-[active]:text-foreground";
export type NotificationMenuProps = typeof notificationMenuOptions.props.Type;
export type { NotificationTextItem as NotificationItem } from "./schema";

/** The host owns scoped records, navigation hrefs, mutations and their pending/error state. */
export const NotificationMenu = Html.component({
  ...notificationMenuOptions,
  reads: { locale: krakstackLocaleRead },
}).make({
  ...notificationMenuBehaviours,
  view: (h, model) => {
    const notificationMenuClasses = resolveNotificationMenuClasses(
      h.props.classes,
    );
    const props = h.props;
    const locale = props.locale ?? h.reads.locale?.locale ?? "en";
    const labels = notificationMenuMessages(locale, props.messages);
    const { inbox, archive, unreadIds } = groupNotifications(
      props.notifications,
    );
    const unreadCount = unreadIds.length;
    const tabs = [{ value: "inbox" }, { value: "archive" }] as const;
    const rows = model.tab === "inbox" ? inbox : archive;
    const inboxIds = inbox.map(({ id }) => id);
    const pending = (ids: readonly string[]) =>
      ids.some((id) => props.archivingIds?.includes(id));
    const archiveButton = (
      ids: readonly string[],
      label: string,
      showLabel = false,
    ) =>
      Button(h, {
        variant: showLabel ? "outline" : "ghost",
        size: showLabel ? "default" : "icon",
        class: showLabel ? "w-full" : "absolute end-2 top-2",
        props: { type: "button", disabled: pending(ids) },
        onPress: Message.Archive({ ids }),
      })
        .attrs({
          "aria-label": label,
          title: label,
          "aria-busy": pending(ids) ? "true" : undefined,
        })
        .children(ArchiveIcon(h, { size: 16 }), showLabel && label);
    return Popover(h, {
      props: { open: props.open ?? model.open, align: "end", sideOffset: 8 },
      onEmit: {
        RequestedOpen: () => Message.Open({ open: true }),
        RequestedClose: () => Message.Open({ open: false }),
        Settled: () => undefined,
      },
      view: (popover) =>
        h.div(
          popover
            .trigger({
              element: h.button.class(
                buttonVariants({
                  variant: "outline",
                  size: "icon",
                  class: "relative",
                }),
              ),
            })
            .attrs({
              "aria-label": unreadCount
                ? labels.unread(unreadCount)
                : labels.notifications,
            })
            .children(
              BellIcon(h, { size: 16 }),
              unreadCount > 0 &&
                h.span
                  .class(
                    "absolute -top-2 -end-2 rounded-full bg-primary px-1.5 text-xs text-primary-foreground",
                  )
                  .attr("aria-hidden", "true")
                  .children(unreadCount > 99 ? "99+" : String(unreadCount)),
            ),
          popover.portal(h.div)?.children(
            PopoverPositioner(h, popover).children(
              PopoverPopup(h, popover, {
                size: "auto",
                class: cn(notificationMenuClasses.popup, props.className),
              }).children(
                PopoverTitle(h, popover, {
                  class: notificationMenuClasses.header,
                }).children(labels.notifications),
                MenuTabs(h, {
                  props: { value: model.tab, tabs },
                  onEmit: {
                    Selected: ({ value }) => Message.Tab({ tab: value }),
                  },
                  view: (parts) =>
                    parts.root(h.div.class("flex min-h-0 flex-col")).children(
                      parts
                        .list(
                          h.div.class(
                            "relative isolate mx-2 my-2 flex shrink-0 gap-0.5 rounded-md bg-muted p-[3px]",
                          ),
                        )
                        .children(
                          parts
                            .tab({
                              element: h.button.class(tabClass),
                              value: "inbox",
                            })
                            .children(
                              InboxIcon(h, { size: 16 }),
                              h.span.class("truncate").children(labels.inbox),
                              inbox.length > 0 &&
                                h.span
                                  .class(
                                    "rounded-full bg-secondary px-1.5 text-xs text-secondary-foreground tabular-nums",
                                  )
                                  .children(String(inbox.length)),
                            ),
                          parts
                            .tab({
                              element: h.button.class(tabClass),
                              value: "archive",
                            })
                            .children(
                              ArchiveTabIcon(h, { size: 16 }),
                              h.span
                                .class("truncate")
                                .children(labels.archived),
                            ),
                          parts.indicator(
                            h.span.class(
                              "pointer-events-none absolute top-0 left-0 h-[var(--active-tab-height)] w-[var(--active-tab-width)] translate-x-[var(--active-tab-left)] translate-y-[var(--active-tab-top)] rounded-sm bg-background shadow-sm transition-[translate,width,height] duration-200 ease-out motion-reduce:transition-none",
                            ),
                          ),
                        ),
                      parts
                        .panel({
                          element: h.div.class("flex min-h-0 flex-col"),
                          value: model.tab,
                        })
                        ?.children(
                          model.tab === "inbox" &&
                            props.canArchive &&
                            inboxIds.length > 0 &&
                            h.div
                              .class("shrink-0 border-b p-2")
                              .children(
                                archiveButton(
                                  inboxIds,
                                  labels.archiveAll,
                                  true,
                                ),
                              ),
                          props.isLoading
                            ? h.p
                                .attr("role", "status")
                                .class("p-6 text-sm")
                                .children(labels.loading)
                            : props.error || rows.length === 0
                              ? h.div
                                  .class(
                                    "grid justify-items-center gap-2 p-6 text-center",
                                  )
                                  .children(
                                    (props.error
                                      ? AlertIcon
                                      : model.tab === "inbox"
                                        ? BellDotIcon
                                        : ArchiveIcon)(h),
                                    h.strong.children(
                                      props.error
                                        ? labels.errorTitle
                                        : model.tab === "inbox"
                                          ? labels.emptyInboxTitle
                                          : labels.emptyArchiveTitle,
                                    ),
                                    h.p
                                      .class("text-muted-foreground text-sm")
                                      .children(
                                        props.error
                                          ? labels.errorDescription
                                          : model.tab === "inbox"
                                            ? labels.emptyInboxDescription
                                            : labels.emptyArchiveDescription,
                                      ),
                                  )
                              : ScrollArea(h, {
                                  view: (area) =>
                                    ScrollAreaRoot(h, area, {
                                      class:
                                        "flex min-h-0 flex-col rounded-none border-0 bg-transparent",
                                    }).children(
                                      ScrollAreaViewport(h, area, {
                                        class:
                                          "h-auto min-h-0 max-h-[min(24rem,60svh)]",
                                      }).children(
                                        ScrollAreaContent(h, area, {
                                          class: "w-full min-w-0",
                                        }).children(
                                          h.ul
                                            .class("w-full min-w-0 divide-y")
                                            .children(
                                              rows.map((item) => {
                                                const unread =
                                                  !item.readAt &&
                                                  !item.archivedAt;
                                                const canArchive =
                                                  props.canArchive &&
                                                  model.tab === "inbox";
                                                const rowClass = cn(
                                                  notificationRowLayout,
                                                  canArchive &&
                                                    notificationArchiveInset,
                                                );
                                                const details = h.span
                                                  .class(
                                                    "grid min-w-0 gap-1 text-sm",
                                                  )
                                                  .children(
                                                    h.span
                                                      .class(
                                                        "flex items-center gap-2 font-medium",
                                                      )
                                                      .children(
                                                        unread &&
                                                          h.span
                                                            .attr(
                                                              "aria-hidden",
                                                              "true",
                                                            )
                                                            .class(
                                                              "size-2 shrink-0 rounded-full bg-primary",
                                                            ),
                                                        item.title,
                                                      ),
                                                    item.description &&
                                                      h.span
                                                        .class(
                                                          "line-clamp-2 text-muted-foreground text-xs",
                                                        )
                                                        .children(
                                                          item.description,
                                                        ),
                                                    h.span
                                                      .class(
                                                        "text-muted-foreground text-xs",
                                                      )
                                                      .children(
                                                        item.timestampLabel ??
                                                          formatNotificationDate(
                                                            item.createdAt,
                                                            locale,
                                                          ),
                                                      ),
                                                  );
                                                return h.li
                                                  .key(item.id)
                                                  .class(
                                                    cn(
                                                      "relative w-full min-w-0",
                                                      unread && "bg-muted/70",
                                                    ),
                                                  )
                                                  .children(
                                                    item.href
                                                      ? h.a
                                                          .class(
                                                            cn(
                                                              "hover:bg-muted block focus-visible:outline-offset-[-2px]",
                                                              rowClass,
                                                            ),
                                                          )
                                                          .attr(
                                                            "href",
                                                            item.href,
                                                          )
                                                          .children(details)
                                                      : h.div
                                                          .class(rowClass)
                                                          .children(details),
                                                    canArchive &&
                                                      archiveButton(
                                                        [item.id],
                                                        labels.archiveItem(
                                                          item.title,
                                                        ),
                                                      ),
                                                  );
                                              }),
                                            ),
                                        ),
                                      ),
                                      ScrollAreaScrollbar(h, area),
                                    ),
                                }),
                        ),
                    ),
                }),
              ),
            ),
          ),
        ),
    });
  },
});
