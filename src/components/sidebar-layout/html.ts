import { Effect, Predicate, Schema } from "effect";
import { Component, Mount } from "effect/ui";
import { Html, HtmlSubscription } from "effect/ui/html";
import { Dialog, Tooltip } from "effect/ui/kit";
import { buttonVariants } from "@/components/effectcn/button";
import {
  DialogBackdrop,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { PanelLeft as PanelIcon, createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveSidebarLayoutClasses } from "./classes";
import {
  centerActiveSidebarLink,
  isNavItemActive,
  persistSidebar,
  SidebarLayoutMessage as Message,
  sidebarLayoutBehaviours,
  sidebarLayoutOptions,
} from "./index";
import {
  NavItemSchema,
  SidebarLayoutPropsSchema,
  SidebarPageHeaderPropsSchema,
} from "./schema";

const CenterActiveLink = Mount.make(
  "SidebarLayout/CenterActiveLink",
  { args: {} },
  (sidebar: HTMLDivElement) =>
    Effect.sync(() => centerActiveSidebarLink(sidebar)).pipe(
      Effect.as(Component.noop),
    ),
);

export type { SidebarPageHeaderProps, SidebarCollapsible } from "./schema";
const badges = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  outline: "border",
  destructive: "bg-destructive text-white",
};

export const SidebarPageHeader = Html.component({
  name: "SidebarPageHeader",
  props: SidebarPageHeaderPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  slots: ["actions"],
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const sidebarLayoutClasses = resolveSidebarLayoutClasses(h.props.classes);
    return h.header
      .class(sidebarLayoutClasses.header)
      .children(
        h.div
          .class(sidebarLayoutClasses.headerMain)
          .children(
            h.props.badge &&
              h.span
                .class(
                  cn(
                    "w-fit rounded px-2 py-0.5 text-xs font-medium",
                    badges[h.props.badge.variant ?? "secondary"],
                  ),
                )
                .children(h.props.badge.label),
            h.div
              .class(sidebarLayoutClasses.headerText)
              .children(
                h.h1.class(sidebarLayoutClasses.title).children(h.props.title),
                h.props.description &&
                  h.p
                    .class(sidebarLayoutClasses.description)
                    .children(h.props.description),
              ),
          ),
        h.div.class("flex gap-2 empty:hidden").children(h.slots.actions),
      );
  },
});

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
type IconRenderer = ReturnType<typeof createLucideIcon>;
const IconRenderer = Schema.declare((value): value is IconRenderer =>
  Predicate.isFunction(value),
).annotate({ identifier: "SidebarIconRenderer" });
const ChildItem = Schema.Struct({
  label: NavItemSchema.fields.label,
  href: NavItemSchema.fields.href,
}).annotate({ identifier: "SidebarHtmlChildItem" });
export const SidebarHtmlNavItem = NavItemSchema.mapFields((fields) => ({
  ...fields,
  icon: Schema.optional(Schema.Union([IconRenderer, IconNode])),
  children: Schema.optional(Schema.Array(ChildItem)),
}));
const Group = Schema.Struct({
  label: Schema.String,
  items: Schema.Array(SidebarHtmlNavItem),
});
const props = SidebarLayoutPropsSchema.mapFields((fields) => ({
  ...fields,
  groups: Schema.Array(Group),
  locale: Schema.optional(Schema.String),
  currentPath: Schema.optional(Schema.String),
  toggleLabel: Schema.optional(Schema.String),
}));
export type SidebarLayoutProps = typeof props.Type;
export type NavGroup = typeof Group.Type;
export type NavItem = typeof SidebarHtmlNavItem.Type;

export const desktopSidebarQuery = "(min-width: 48rem)";

export const SidebarLayout = Html.component({
  ...sidebarLayoutOptions,
  props,
  slots: ["content", "sidebarHeader", "sidebarFooter", "headerActions"],
}).make({
  ...sidebarLayoutBehaviours,
  subscriptions: () => [
    HtmlSubscription.onMediaQuery(desktopSidebarQuery, (desktop) =>
      Message.SetMobileViewport({ mobile: !desktop }),
    ),
  ],
  view: (h, model) => {
    const sidebarLayoutClasses = resolveSidebarLayoutClasses(h.props.classes);
    const {
      groups,
      fullPage,
      sidebarCollapsible = "icon",
      contentClassName,
      currentPath,
      locale,
      toggleLabel = locale?.startsWith("fr")
        ? "Afficher ou masquer la barre latérale"
        : "Toggle sidebar",
    } = h.props;
    const fixed = sidebarCollapsible === "none";
    const mobile = model.mobile && !fixed;
    const compact = !model.open && sidebarCollapsible === "icon";
    const offcanvasClosed = !model.open && sidebarCollapsible === "offcanvas";
    const rail = (narrow: boolean, mobile: boolean) =>
      h.nav
        .attr("aria-label", toggleLabel)
        .attr("inert", !mobile && offcanvasClosed ? "" : undefined)
        .class("flex min-h-0 min-w-0 flex-1 flex-col")
        .children(
          h.div
            .attr("data-collapsible", narrow ? "icon" : undefined)
            .class("group shrink-0 overflow-x-clip")
            .children(
              h.div
                .class(
                  cn(
                    "flex flex-col gap-2 p-2 empty:hidden",
                    !mobile &&
                      "[&_[data-slot=app-brand]]:transition-[padding] [&_[data-slot=app-brand]]:duration-200 [&_[data-slot=app-brand]]:ease-in-out motion-reduce:[&_[data-slot=app-brand]]:transition-none",
                    narrow && "[&_[data-slot=app-brand]]:px-0",
                    !mobile && "w-64",
                  ),
                )
                .children(h.slots.sidebarHeader),
            ),
          h.div
            .attr("data-collapsible", narrow ? "icon" : undefined)
            .class(
              "group no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden",
            )
            .onMount(CenterActiveLink({}))
            .children(
              groups.map((group) =>
                h.section
                  .key(group.label)
                  .class("flex min-w-0 flex-col p-2")
                  .children(
                    h.h2
                      .class(
                        cn(
                          "text-sidebar-foreground/70 flex h-8 shrink-0 items-center px-2 text-xs font-medium",
                          narrow && "sr-only",
                        ),
                      )
                      .children(group.label),
                    h.ul.class("grid gap-1").children(
                      ...group.items.map((item) => {
                        const active = isNavItemActive(currentPath, item);
                        const icon = Predicate.isFunction(item.icon)
                          ? item.icon
                          : item.icon && createLucideIcon(item.icon);
                        const link = h.a
                          .attrs({
                            href: item.href,
                            target: item.external ? "_blank" : undefined,
                            rel: item.external ? "noreferrer" : undefined,
                            "aria-current": active ? "page" : undefined,
                            "aria-label": narrow ? item.label : undefined,
                            "data-active": active ? "" : undefined,
                          })
                          .class(
                            cn(
                              "hover:bg-sidebar-accent data-[active]:bg-sidebar-accent flex items-center rounded-md text-sm data-[active]:font-medium",
                              narrow
                                ? "size-8 justify-center"
                                : "min-h-8 gap-2 p-2",
                            ),
                          );
                        const renderLink = (element: typeof link) =>
                          element.children(
                            icon
                              ? icon(h, {
                                  size: 16,
                                  className: "shrink-0",
                                })
                              : narrow &&
                                  h.span
                                    .attr("aria-hidden", "true")
                                    .children(item.label.slice(0, 1)),
                            h.span
                              .class(narrow ? "sr-only" : "truncate")
                              .children(item.label),
                            item.badge &&
                              !narrow &&
                              h.span
                                .class(
                                  "bg-secondary text-secondary-foreground ml-auto rounded px-2 py-0.5 text-xs",
                                )
                                .children(item.badge),
                          );
                        const subitems = item.children ?? [];
                        return h.li.key(item.href).children(
                          narrow
                            ? Tooltip(h, {
                                key: JSON.stringify([group.label, item.href]),
                                props: {
                                  open: model.tooltipHref === item.href,
                                  side: "right",
                                  sideOffset: 8,
                                  describesTrigger: false,
                                },
                                onEmit: {
                                  RequestedOpen: () =>
                                    Message.SetItemTooltip({
                                      href: item.href,
                                      open: true,
                                    }),
                                  RequestedClose: () =>
                                    Message.SetItemTooltip({
                                      href: item.href,
                                      open: false,
                                    }),
                                },
                                view: (tooltip) =>
                                  h.div.children(
                                    renderLink(tooltip.trigger(link)),
                                    tooltip
                                      .positioner(
                                        h.div.class(
                                          "z-50 overflow-visible border-0 bg-transparent p-0",
                                        ),
                                      )
                                      .children(
                                        tooltip
                                          .popup(
                                            h.div.class(
                                              "bg-foreground text-background rounded-md px-2 py-1 text-xs",
                                            ),
                                          )
                                          .children(item.label),
                                      ),
                                  ),
                              })
                            : renderLink(
                                mobile
                                  ? link.on(
                                      "click",
                                      Message.SetMobileOpen({ open: false }),
                                    )
                                  : link,
                              ),
                          !narrow &&
                            subitems.length > 0 &&
                            h.ul
                              .attr("aria-label", item.label)
                              .class(
                                "border-sidebar-border mx-3.5 grid gap-1 border-l px-2.5 py-0.5",
                              )
                              .children(
                                subitems.map((child) => {
                                  const active = isNavItemActive(currentPath, {
                                    ...child,
                                    exact: true,
                                  });
                                  const link = h.a
                                    .attrs({
                                      href: child.href,
                                      "aria-current": active
                                        ? "page"
                                        : undefined,
                                      "data-active": active ? "" : undefined,
                                    })
                                    .class(
                                      "hover:bg-sidebar-accent data-[active]:bg-sidebar-accent block rounded-md px-2 py-1 text-sm data-[active]:font-medium",
                                    );
                                  return h.li
                                    .key(child.href)
                                    .children(
                                      (mobile
                                        ? link.on(
                                            "click",
                                            Message.SetMobileOpen({
                                              open: false,
                                            }),
                                          )
                                        : link
                                      ).children(child.label),
                                    );
                                }),
                              ),
                        );
                      }),
                    ),
                  ),
              ),
            ),
          h.div
            .attr("data-collapsible", narrow ? "icon" : undefined)
            .class("group flex flex-col gap-2 p-2 empty:hidden")
            .children(h.slots.sidebarFooter),
        );
    const toggleDesktop = () => {
      persistSidebar(!model.open);
      return Message.SetOpen({ open: !model.open });
    };
    const toggle = h.button
      .class(buttonVariants({ variant: "ghost", size: "icon-sm" }))
      .attrs({
        type: "button",
        "aria-label": toggleLabel,
      });
    return Dialog(h, {
      props: { open: mobile && model.mobileOpen },
      onEmit: {
        RequestedOpen: () => Message.SetMobileOpen({ open: true }),
        RequestedClose: () => Message.SetMobileOpen({ open: false }),
        Settled: () => undefined,
      },
      view: (dialog) =>
        h.div
          .class(
            cn(
              "flex min-h-svh min-w-0",
              fullPage && sidebarLayoutClasses.desktopViewport,
            ),
          )
          .children(
            !mobile &&
              h.aside
                .attr("id", h.id("sidebar"))
                .class(
                  cn(
                    "bg-sidebar text-sidebar-foreground sticky top-0 z-20 h-svh shrink-0 flex-col border-r transition-[width] duration-200 ease-in-out motion-reduce:transition-none",
                    fixed
                      ? "flex w-64"
                      : model.open
                        ? "hidden w-64 md:flex"
                        : compact
                          ? "hidden w-12 md:flex"
                          : "hidden w-0 border-r-0 md:flex",
                  ),
                )
                .children(
                  rail(compact, false),
                  !fixed &&
                    h.button
                      .attrs({
                        type: "button",
                        tabindex: "-1",
                        title: toggleLabel,
                        "aria-label": toggleLabel,
                        "aria-controls": h.id("sidebar"),
                        "aria-expanded": model.open ? "true" : "false",
                        "data-sidebar": "rail",
                      })
                      .class(
                        cn(
                          "hover:after:bg-sidebar-border absolute inset-y-0 -right-2 w-4 after:absolute after:inset-y-0 after:left-1/2 after:w-0.5",
                          model.open ? "cursor-w-resize" : "cursor-e-resize",
                        ),
                      )
                      .on("click", toggleDesktop),
                ),
            h.main.class("min-w-0 flex-1 overflow-x-clip").children(
              h.header
                .class(
                  "bg-background/95 sticky top-0 z-10 flex h-14 items-center gap-2 border-b px-4 backdrop-blur",
                )
                .children(
                  !fixed &&
                    (mobile
                      ? dialog.trigger(toggle)
                      : toggle
                          .attrs({
                            "aria-controls": h.id("sidebar"),
                            "aria-expanded": model.open ? "true" : "false",
                          })
                          .on("click", toggleDesktop)
                    ).children(PanelIcon(h, { size: 16 })),
                  h.div
                    .class(sidebarLayoutClasses.toolbar)
                    .children(h.slots.headerActions),
                ),
              h.div
                .class(
                  cn(
                    sidebarLayoutClasses.content,
                    contentClassName ?? "flex flex-col gap-6 px-5 py-6 md:px-8",
                  ),
                )
                .children(h.slots.content),
            ),
            mobile &&
              dialog.portal(h.div)?.children(
                DialogBackdrop(h, dialog, {
                  class: "motion-reduce:transition-none",
                }),
                DialogViewport(h, dialog, {
                  class: "place-items-stretch justify-items-start p-0",
                }).children(
                  DialogPopup(h, dialog, {
                    class:
                      "bg-sidebar text-sidebar-foreground h-full w-72 max-w-full rounded-none p-0 transition-transform duration-200 ease-in-out data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full data-[starting-style]:scale-100 data-[ending-style]:scale-100 data-[starting-style]:opacity-100 data-[ending-style]:opacity-100 motion-reduce:transition-none",
                  }).children(
                    DialogTitle(h, dialog, { class: "sr-only" }).children(
                      toggleLabel,
                    ),
                    rail(false, true),
                  ),
                ),
              ),
          ),
    });
  },
});
