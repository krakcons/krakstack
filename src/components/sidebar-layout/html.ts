import { Predicate, Schema } from "effect";
import { Html } from "effect/ui/html";
import { Dialog } from "effect/ui/kit";
import { PanelLeft } from "lucide";
import { buttonVariants } from "@/components/effectcn/button";
import {
  DialogBackdrop,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import { resolveSidebarLayoutClasses } from "./classes";
import {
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

export type { SidebarPageHeaderProps, SidebarCollapsible } from "./schema";
const PanelIcon = createLucideIcon(PanelLeft);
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
const IconRenderer = Schema.declare(
  (value): value is IconRenderer => Predicate.isFunction(value),
).annotate({ identifier: "SidebarIconRenderer" });
const Item = NavItemSchema.mapFields((fields) => ({
  ...fields,
  icon: Schema.optional(Schema.Union([IconRenderer, IconNode])),
}));
const Group = Schema.Struct({
  label: Schema.String,
  items: Schema.Array(Item),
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
export type NavItem = typeof Item.Type;

export const SidebarLayout = Html.component({
  ...sidebarLayoutOptions,
  props,
  slots: ["content", "sidebarHeader", "sidebarFooter", "headerActions"],
}).make({
  ...sidebarLayoutBehaviours,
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
    const compact = !model.open && sidebarCollapsible === "icon";
    const rail = (narrow: boolean, mobile: boolean) =>
      h.nav
        .attr("aria-label", toggleLabel)
        .class("flex min-h-0 flex-1 flex-col gap-4 overflow-auto p-2")
        .children(
          h.div.class("empty:hidden").children(h.slots.sidebarHeader),
          ...groups.map((group) =>
            h.section.key(group.label).children(
              h.h2
                .class(
                  cn(
                    "text-muted-foreground px-2 text-xs font-medium",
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
                      "data-active": active ? "" : undefined,
                      title: narrow ? item.label : undefined,
                    })
                    .class(
                      "hover:bg-sidebar-accent data-[active]:bg-sidebar-accent flex min-h-8 items-center gap-2 rounded-md px-2 text-sm",
                    );
                  return h.li.key(item.href).children(
                    (mobile
                      ? link.on("click", Message.SetMobileOpen({ open: false }))
                      : link
                    ).children(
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
                    ),
                  );
                }),
              ),
            ),
          ),
          h.div.class("mt-auto empty:hidden").children(h.slots.sidebarFooter),
        );
    const toggle = h.button
      .class(buttonVariants({ variant: "ghost", size: "icon-sm" }))
      .attrs({
        type: "button",
        "aria-label": toggleLabel,
        "aria-controls": h.id("sidebar"),
        "aria-expanded": model.open ? "true" : "false",
      });
    return Dialog(h, {
      props: { open: model.mobileOpen && !fixed },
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
            h.aside
              .attr("id", h.id("sidebar"))
              .class(
                cn(
                  "bg-sidebar text-sidebar-foreground sticky top-0 h-svh shrink-0 flex-col border-r",
                  fixed
                    ? "flex w-64"
                    : model.open
                      ? "hidden w-64 md:flex"
                      : compact
                        ? "hidden w-14 md:flex"
                        : "hidden",
                ),
              )
              .children(rail(compact, false)),
            h.main.class("min-w-0 flex-1 overflow-x-clip").children(
              h.header
                .class(
                  "bg-background/95 sticky top-0 z-10 flex h-14 items-center gap-2 border-b px-4 backdrop-blur",
                )
                .children(
                  !fixed &&
                    toggle
                      .class(
                        buttonVariants({
                          variant: "ghost",
                          size: "icon-sm",
                          class: "hidden md:inline-flex",
                        }),
                      )
                      .on("click", () => {
                        persistSidebar(!model.open);
                        return Message.SetOpen({ open: !model.open });
                      })
                      .children(PanelIcon(h, { size: 16 })),
                  !fixed &&
                    dialog
                      .trigger(
                        h.button.class(
                          buttonVariants({
                            variant: "ghost",
                            size: "icon-sm",
                            class: "md:hidden",
                          }),
                        ),
                      )
                      .attr("aria-label", toggleLabel)
                      .children(PanelIcon(h, { size: 16 })),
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
            dialog.portal(h.div.class("md:hidden"))?.children(
              DialogBackdrop(h, dialog, {
                class: "motion-reduce:transition-none",
              }),
              DialogViewport(h, dialog, {
                class: "place-items-stretch justify-items-start p-0",
              }).children(
                DialogPopup(h, dialog, {
                  class:
                    "bg-sidebar text-sidebar-foreground h-full w-64 max-w-full rounded-none p-0 data-[starting-style]:-translate-x-10 data-[ending-style]:-translate-x-10 data-[starting-style]:scale-100 data-[ending-style]:scale-100 motion-reduce:transition-none",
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
