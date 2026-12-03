import { Schema } from "effect";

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
export const SidebarLayoutPropsSchema = Schema.Struct({
  groups: Schema.Array(NavGroupSchema),
  contentClassName: Schema.optional(Schema.String),
  fullPage: Schema.optional(Schema.Boolean),
  sidebarCollapsible: Schema.optional(SidebarCollapsibleSchema),
  defaultOpen: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "SidebarLayoutProps" });
export type SidebarLayoutProps = typeof SidebarLayoutPropsSchema.Type;
export const SidebarPageHeaderPropsSchema = Schema.Struct({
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
