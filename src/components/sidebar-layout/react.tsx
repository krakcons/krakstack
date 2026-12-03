import { Link, Outlet } from "@tanstack/react-router";
import { Component, View } from "effect/ui";
import type { LucideIcon } from "lucide-react";
import { useModel } from "@/lib/effect-ui-adapter/use-model";

import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

import {
  SidebarLayoutMessage as Message,
  sidebarLayoutBehaviours,
  sidebarLayoutOptions,
} from "./index";
import type {
  NavItem as SharedItem,
  NavGroup as SharedGroup,
  SidebarCollapsible,
  SidebarLayoutProps,
  SidebarPageHeaderProps as SharedHeader,
} from "./schema";
export type { SidebarCollapsible } from "./schema";

const SidebarModel = Component.define(sidebarLayoutOptions).make({
  ...sidebarLayoutBehaviours,
  view: () => View.text(""),
});

type NavItem = Omit<SharedItem, "label" | "badge"> & {
  label: () => string;
  icon?: LucideIcon;
  badge?: () => string;
};

type NavGroup = Omit<SharedGroup, "label" | "items"> & {
  label: () => string;
  items: NavItem[];
};

export type { NavItem, NavGroup };

export const useSidebarLayout = () => {
  const { isMobile } = useSidebar();
  return { isMobile };
};

type AppSidebarProps = {
  collapsible: SidebarCollapsible;
  footer?: React.ReactNode;
  groups: NavGroup[];
  header?: React.ReactNode;
};

function AppSidebar({ collapsible, footer, groups, header }: AppSidebarProps) {
  const { isMobile, setOpenMobile } = useSidebar();

  const closeMobileSidebar = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar collapsible={collapsible}>
      {header && <SidebarHeader>{header}</SidebarHeader>}
      <SidebarContent className="group-data-[collapsible=icon]:overflow-x-hidden group-data-[collapsible=icon]:overflow-y-auto">
        {groups.map((group) => (
          <SidebarGroup key={group.label()}>
            <SidebarGroupLabel>{group.label()}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const render = item.external ? (
                    <a href={item.href} target="_blank" rel="noreferrer" />
                  ) : (
                    <Link
                      to={item.href}
                      activeOptions={{
                        exact: item.exact ?? false,
                        includeSearch: false,
                      }}
                      activeProps={{ "data-active": "" }}
                    />
                  );

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        className="h-auto min-h-8"
                        onClick={closeMobileSidebar}
                        render={render}
                        tooltip={item.label()}
                      >
                        {item.icon ? <item.icon /> : null}
                        <span>{item.label()}</span>
                        {item.badge ? (
                          <Badge className="ml-auto" variant="secondary">
                            {item.badge()}
                          </Badge>
                        ) : null}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      {footer ? <SidebarFooter>{footer}</SidebarFooter> : null}
      <SidebarRail />
    </Sidebar>
  );
}

type SidebarPageHeaderProps = SharedHeader & {
  actions?: React.ReactNode;
};

export function SidebarPageHeader({
  title,
  description,
  badge,
  actions,
}: SidebarPageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-col gap-2">
        {badge ? (
          <Badge className="w-fit" variant={badge.variant ?? "secondary"}>
            {badge.label}
          </Badge>
        ) : null}
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {description ? (
            <p className="text-muted-foreground max-w-2xl text-sm">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="flex gap-2">{actions}</div> : null}
    </header>
  );
}

export function SidebarLayout({
  groups,
  children,
  sidebarFooter,
  sidebarHeader,
  headerActions,
  contentClassName,
  fullPage = false,
  sidebarCollapsible = "icon",
  defaultOpen = true,
}: Omit<SidebarLayoutProps, "groups"> & {
  groups: NavGroup[];
  children?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  sidebarHeader?: React.ReactNode;
  headerActions?: React.ReactNode;
}) {
  const {
    model: { open: sidebarOpen },
    send,
  } = useModel(SidebarModel, {
    // The desktop preference does not depend on navigation or its React content.
    groups: [],
    defaultOpen,
  });

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={(open) => send(Message.SetOpen({ open }))}
      className={cn(fullPage && "xl:h-svh xl:min-h-0 xl:overflow-hidden")}
    >
      <AppSidebar
        collapsible={sidebarCollapsible}
        footer={sidebarFooter}
        groups={groups}
        header={sidebarHeader}
      />
      <SidebarInset
        className={cn(
          "min-w-0 overflow-x-clip",
          fullPage && "xl:h-svh xl:min-h-0 xl:overflow-hidden",
        )}
      >
        {/* Reserve the top bar's space while keeping it outside document overscroll. */}
        <div className="h-14 shrink-0">
          <header
            className={cn(
              "bg-background/95 supports-[backdrop-filter]:bg-background/60 fixed inset-x-0 top-0 z-10 flex h-14 items-center gap-2 border-b px-4 backdrop-blur transition-[left] duration-200 ease-linear",
              sidebarCollapsible === "none"
                ? "left-(--sidebar-width)"
                : sidebarOpen
                  ? "md:left-(--sidebar-width)"
                  : sidebarCollapsible === "icon"
                    ? "md:left-(--sidebar-width-icon)"
                    : "md:left-0",
              fullPage && "xl:static",
            )}
          >
            <SidebarTrigger />
            <div className="ml-auto flex items-center gap-2">
              {headerActions}
            </div>
          </header>
        </div>
        <div
          className={cn(
            "isolate",
            contentClassName ?? "flex flex-col gap-6 px-5 py-6 md:px-8",
          )}
        >
          {children ?? <Outlet />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
