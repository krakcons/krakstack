import { Option, Schema } from "effect";
import { Cookies } from "effect/http";
import { Component, UiSchema } from "effect/ui";
import { SidebarLayoutPropsSchema, type NavItem } from "./schema";

const cookieName = "sidebar_state";
const SidebarOpenCookie = Schema.Literals(["true", "false"]).annotate({
  identifier: "SidebarOpenCookie",
});
export const getSidebarDefaultOpen = (defaultOpen: boolean) =>
  Schema.decodeUnknownOption(SidebarOpenCookie)(
    Cookies.parseHeader(globalThis.document?.cookie ?? "")[cookieName],
  ).pipe(
    Option.map((value) => value === "true"),
    Option.getOrElse(() => defaultOpen),
  );

export const persistSidebar = (open: boolean) => {
  if (globalThis.document)
    globalThis.document.cookie = `${cookieName}=${open}; path=/; max-age=604800`;
};

export const isNavItemActive = (path: string | undefined, item: NavItem) => {
  const normalize = (value: string) =>
    value.split(/[?#]/, 1)[0]?.replace(/\/+$/, "") || "/";
  if (
    !path ||
    item.external ||
    !item.href.startsWith("/") ||
    item.href.startsWith("//")
  )
    return false;
  const current = normalize(path);
  const target = normalize(item.href);
  return (
    current === target ||
    (!item.exact && target !== "/" && current.startsWith(`${target}/`))
  );
};

// Keep this self-contained: React also emits it in the SSR bootstrap script.
export const centerActiveSidebarLink = (sidebar: HTMLElement | null) => {
  if (!sidebar?.clientHeight) return;
  let active: HTMLAnchorElement | undefined;
  for (const link of sidebar.querySelectorAll<HTMLAnchorElement>(
    'a[aria-current="page"]',
  )) {
    if (!link.getClientRects().length) continue;
    if (!active || link.pathname.length > active.pathname.length) active = link;
  }
  if (!active) return;

  const link = active.getBoundingClientRect();
  const sidebarTop = sidebar.getBoundingClientRect().top;
  // Only scroll the navigation pane; leave document scroll restoration alone.
  sidebar.scrollTop +=
    link.top + link.height / 2 - (sidebarTop + sidebar.clientHeight / 2);
};

export const SidebarLayoutMessage = UiSchema.TaggedEnum({
  SetOpen: { open: Schema.Boolean },
  RestoredOpen: { open: Schema.Boolean },
  SetMobileOpen: { open: Schema.Boolean },
  SetMobileViewport: { mobile: Schema.Boolean },
  SetItemTooltip: { href: Schema.String, open: Schema.Boolean },
}).annotate({ identifier: "SidebarLayoutMessage" });
export const sidebarLayoutOptions = {
  name: "SidebarLayout",
  props: SidebarLayoutPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    mobileOpen: Schema.Boolean,
    mobile: Schema.Boolean,
    tooltipHref: Schema.NullOr(Schema.String),
  }).annotate({ identifier: "SidebarLayoutModel" }),
  message: SidebarLayoutMessage,
  restore: false,
} as const;
type Model = typeof sidebarLayoutOptions.model.Type;
type Message = typeof SidebarLayoutMessage.Type;
type Props = typeof SidebarLayoutPropsSchema.Type;
const update: (
  context: Component.Update<Model, Message, never, Props>,
  message: Message,
) => Model = Component.define(sidebarLayoutOptions).update({
  SetOpen: ($, { open }) => ({ ...$.model, open, tooltipHref: null }),
  RestoredOpen: ($, { open }) =>
    $.model.open === open ? $.model : { ...$.model, open, tooltipHref: null },
  SetMobileOpen: ($, { open }) => ({
    ...$.model,
    mobileOpen: open,
    tooltipHref: null,
  }),
  SetMobileViewport: ($, { mobile }) =>
    $.model.mobile === mobile
      ? $.model
      : { ...$.model, mobile, mobileOpen: false, tooltipHref: null },
  SetItemTooltip: ($, { href, open }) =>
    open
      ? { ...$.model, tooltipHref: href }
      : $.model.tooltipHref === href
        ? { ...$.model, tooltipHref: null }
        : $.model,
});

export const sidebarLayoutBehaviours = {
  init: ({ props }: { props: Props }): Model => ({
    open: getSidebarDefaultOpen(props.defaultOpen ?? true),
    mobileOpen: false,
    mobile: false,
    tooltipHref: null,
  }),
  update,
};
