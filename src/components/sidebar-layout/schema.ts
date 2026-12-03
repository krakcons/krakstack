import { Schema, Struct } from "effect";
import { sidebarLayoutClasses } from "./classes";

export const SidebarCollapsibleSchema = Schema.Literals([
  "icon",
  "offcanvas",
  "none",
]);
export type SidebarCollapsible = typeof SidebarCollapsibleSchema.Type;
export const NavItemSchema = Schema.Struct({
  label: Schema.String,
  href: Schema.String,
  exact: Schema.optional(Schema.Boolean),
  badge: Schema.optional(Schema.String),
  external: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "SidebarNavItem" });
export type NavItem = typeof NavItemSchema.Type;
const NavGroupSchema = Schema.Struct({
  label: Schema.String,
  items: Schema.Array(NavItemSchema),
}).annotate({ identifier: "SidebarNavGroup" });
export type NavGroup = typeof NavGroupSchema.Type;
const layoutSlots = ["toolbar", "content", "desktopViewport"] as const;
const SidebarLayoutClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(Struct.pick(sidebarLayoutClasses, layoutSlots))),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "SidebarLayoutClassesOverrides" });

const SidebarPageHeaderClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(Struct.omit(sidebarLayoutClasses, layoutSlots))),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "SidebarPageHeaderClassesOverrides" });

export type SidebarLayoutClassesOverrides =
  typeof SidebarLayoutClassesOverridesSchema.Type &
    typeof SidebarPageHeaderClassesOverridesSchema.Type;

export const SidebarLayoutPropsSchema = Schema.Struct({
  classes: Schema.optional(SidebarLayoutClassesOverridesSchema),
  groups: Schema.Array(NavGroupSchema),
  contentClassName: Schema.optional(Schema.String),
  fullPage: Schema.optional(Schema.Boolean),
  sidebarCollapsible: Schema.optional(SidebarCollapsibleSchema),
  defaultOpen: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "SidebarLayoutProps" });
export type SidebarLayoutProps = typeof SidebarLayoutPropsSchema.Type;
export const SidebarPageHeaderPropsSchema = Schema.Struct({
  classes: Schema.optional(SidebarPageHeaderClassesOverridesSchema),
  title: Schema.String,
  description: Schema.optional(Schema.String),
  badge: Schema.optional(
    Schema.Struct({
      label: Schema.String,
      variant: Schema.optional(
        Schema.Literals(["default", "secondary", "outline", "destructive"]),
      ),
    }),
  ),
}).annotate({ identifier: "SidebarPageHeaderProps" });
export type SidebarPageHeaderProps = typeof SidebarPageHeaderPropsSchema.Type;
