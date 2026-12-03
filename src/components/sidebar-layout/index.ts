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
  if (typeof document !== "undefined")
    document.cookie = `${cookieName}=${open}; path=/; max-age=604800`;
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

export const SidebarLayoutMessage = UiSchema.TaggedEnum({
  SetOpen: { open: Schema.Boolean },
  SetMobileOpen: { open: Schema.Boolean },
}).annotate({ identifier: "SidebarLayoutMessage" });
export const sidebarLayoutOptions = {
  name: "SidebarLayout",
  props: SidebarLayoutPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    mobileOpen: Schema.Boolean,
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
  SetOpen: ($, { open }) => ({ ...$.model, open }),
  SetMobileOpen: ($, { open }) => ({ ...$.model, mobileOpen: open }),
});

export const sidebarLayoutBehaviours = {
  init: ({ props }: { props: Props }): Model => ({
    open: getSidebarDefaultOpen(props.defaultOpen ?? true),
    mobileOpen: false,
  }),
  update,
};
