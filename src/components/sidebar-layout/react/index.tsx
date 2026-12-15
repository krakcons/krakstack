import { Link, Outlet, ScriptOnce, useRouter } from "@tanstack/react-router";
import { Component, View } from "effect/ui";
import type { LucideIcon } from "lucide-react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type Ref,
} from "react";
import { React as EffectReact } from "@/lib/effect-ui-adapter/react";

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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import {
  resolveSidebarLayoutClasses,
  sidebarBrandHeaderClasses,
  sidebarBrandHeaderViewportClass,
} from "../classes";
import {
  centerActiveSidebarLink,
  SidebarLayoutMessage as Message,
  sidebarLayoutBehaviours,
  sidebarLayoutOptions,
} from "../index";
import type {
  NavItem as SharedItem,
  NavGroup as SharedGroup,
  SidebarCollapsible,
  SidebarLayoutProps,
  SidebarPageHeaderProps as SharedHeader,
} from "../schema";
export type { SidebarCollapsible } from "../schema";

const SidebarModel = Component.define(sidebarLayoutOptions).make({
  ...sidebarLayoutBehaviours,
  view: () => View.text(""),
});

type NavItem = Omit<SharedItem, "label" | "badge"> & {
  label: () => string;
  icon?: LucideIcon;
  badge?: () => string;
  children?: ReadonlyArray<
    Pick<SharedItem, "href"> & Pick<NavItem, "label" | "badge">
  >;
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
  currentPath?: string | undefined;
};

// Bind the pane before ScriptOnce removes the script node.
const sidebarScrollScript = `requestAnimationFrame(
  (${centerActiveSidebarLink.toString()}).bind(null,
    document.currentScript.parentElement.querySelector(':scope > [data-slot="sidebar-content"]')
  )
)`;

function SidebarLinkTooltip({
  label,
  collapsed,
  sidebarState,
  render,
}: {
  label: string;
  collapsed: boolean;
  sidebarState: "expanded" | "collapsed";
  render: (labelRef: Ref<HTMLSpanElement>) => ReactElement;
}) {
  const labelRef = useRef<HTMLSpanElement>(null);
  const [tooltip, setTooltip] = useState({ sidebarState, open: false });
  if (tooltip.sidebarState !== sidebarState)
    setTooltip({ sidebarState, open: false });
  return (
    <Tooltip
      open={tooltip.sidebarState === sidebarState && tooltip.open}
      onOpenChange={(requested) => {
        const text = labelRef.current;
        setTooltip({
          sidebarState,
          open:
            requested &&
            (collapsed || Boolean(text && text.scrollWidth > text.clientWidth)),
        });
      }}
    >
      <TooltipTrigger render={render(labelRef)} />
      <TooltipContent
        side="right"
        className="bg-white text-zinc-950 shadow-md ring-1 ring-black/10 [&>svg]:bg-white [&>svg]:fill-white"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function AppSidebar({
  collapsible,
  footer,
  groups,
  header,
  currentPath,
}: AppSidebarProps) {
  const router = useRouter({ warn: false });
  const { isMobile, openMobile, setOpenMobile, state } = useSidebar();
  const contentRef = useRef<HTMLDivElement>(null);
  const drawerOpen = isMobile && collapsible !== "none" && openMobile;
  const collapsed = collapsible === "icon" && state === "collapsed";

  useLayoutEffect(() => {
    centerActiveSidebarLink(contentRef.current);
  }, [isMobile, drawerOpen]);

  const closeMobileSidebar = () => {
    if (isMobile) setOpenMobile(false);
  };

  const navLink = (href: string, exact: boolean) => {
    if (router)
      return (
        <Link
          // Root-relative links are public URLs and may include a locale prefix.
          {...(href.startsWith("/") && !href.startsWith("//")
            ? { href }
            : { to: href })}
          activeOptions={{ exact, includeSearch: false }}
          activeProps={{ "data-active": "" }}
        />
      );
    const active =
      currentPath === href || (!exact && currentPath?.startsWith(`${href}/`));
    return (
      <a
        href={href}
        aria-current={active ? "page" : undefined}
        data-active={active ? "" : undefined}
      />
    );
  };

  return (
    <Sidebar collapsible={collapsible}>
      {header && (
        <div className={sidebarBrandHeaderViewportClass}>
          <SidebarHeader
            className={sidebarBrandHeaderClasses(
              !isMobile || collapsible === "none",
              collapsed && !isMobile,
            )}
          >
            {header}
          </SidebarHeader>
        </div>
      )}
      <SidebarContent
        ref={contentRef}
        className="group-data-[collapsible=icon]:overflow-x-hidden group-data-[collapsible=icon]:overflow-y-auto"
      >
        {groups.map((group) => (
          <SidebarGroup key={group.label()}>
            <SidebarGroupLabel>{group.label()}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu aria-label={group.label()}>
                {group.items.map((item) => {
                  const label = item.label();
                  const render = item.external ? (
                    <a href={item.href} target="_blank" rel="noreferrer" />
                  ) : (
                    navLink(item.href, item.exact ?? false)
                  );
                  const menuButton = (labelRef?: Ref<HTMLSpanElement>) => (
                    <SidebarMenuButton
                      className="h-auto min-h-8"
                      onClick={closeMobileSidebar}
                      render={render}
                    >
                      {item.icon ? <item.icon /> : null}
                      <span className="min-w-0 truncate" ref={labelRef}>
                        {label}
                      </span>
                      {item.badge ? (
                        <Badge className="ml-auto" variant="secondary">
                          {item.badge()}
                        </Badge>
                      ) : null}
                    </SidebarMenuButton>
                  );

                  return (
                    <SidebarMenuItem key={item.href}>
                      {isMobile ? (
                        menuButton()
                      ) : (
                        <SidebarLinkTooltip
                          sidebarState={state}
                          label={label}
                          collapsed={collapsed}
                          render={menuButton}
                        />
                      )}
                      {item.children?.length ? (
                        <SidebarMenuSub
                          aria-label={label}
                          className="mx-0 ms-3.5 px-0 ps-2.5"
                        >
                          {item.children.map((child) => (
                            <SidebarMenuSubItem key={child.href}>
                              <SidebarMenuSubButton
                                onClick={closeMobileSidebar}
                                render={navLink(child.href, true)}
                              >
                                <span className="min-w-0 flex-1 truncate">
                                  {child.label()}
                                </span>
                                {child.badge && (
                                  <Badge
                                    className="ml-auto shrink-0"
                                    variant="secondary"
                                  >
                                    {child.badge()}
                                  </Badge>
                                )}
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      ) : null}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      {footer ? <SidebarFooter>{footer}</SidebarFooter> : null}
      {router && <ScriptOnce>{sidebarScrollScript}</ScriptOnce>}
      <SidebarRail />
    </Sidebar>
  );
}

type SidebarPageHeaderProps = SharedHeader & {
  actions?: React.ReactNode;
};

export function SidebarPageHeader({
  classes: classOverrides,
  title,
  description,
  badge,
  actions,
}: SidebarPageHeaderProps) {
  const sidebarLayoutClasses = resolveSidebarLayoutClasses(classOverrides);
  return (
    <header className={sidebarLayoutClasses.header}>
      <div className={sidebarLayoutClasses.headerMain}>
        {badge ? (
          <Badge className="w-fit" variant={badge.variant ?? "secondary"}>
            {badge.label}
          </Badge>
        ) : null}
        <div className={sidebarLayoutClasses.headerText}>
          <h1 className={sidebarLayoutClasses.title}>{title}</h1>
          {description ? (
            <p className={sidebarLayoutClasses.description}>{description}</p>
          ) : null}
        </div>
      </div>
      {actions ? <div className="flex gap-2">{actions}</div> : null}
    </header>
  );
}

export function SidebarLayout({
  classes: classOverrides,
  groups,
  currentPath,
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
  currentPath?: string;
  children?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  sidebarHeader?: React.ReactNode;
  headerActions?: React.ReactNode;
}) {
  const sidebarLayoutClasses = resolveSidebarLayoutClasses(classOverrides);
  const {
    model: { open: sidebarOpen },
    send,
  } = EffectReact.useView(SidebarModel, {
    // The desktop preference does not depend on navigation or its React content.
    groups: [],
    defaultOpen,
  });

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={(open) => send(Message.SetOpen({ open }))}
      className={cn(fullPage && sidebarLayoutClasses.desktopViewport)}
    >
      <AppSidebar
        collapsible={sidebarCollapsible}
        footer={sidebarFooter}
        groups={groups}
        currentPath={currentPath}
        header={sidebarHeader}
      />
      <SidebarInset
        className={cn(
          "min-w-0 overflow-x-clip",
          fullPage && sidebarLayoutClasses.desktopViewport,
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
            <div className={sidebarLayoutClasses.toolbar}>{headerActions}</div>
          </header>
        </div>
        <div
          className={cn(
            sidebarLayoutClasses.content,
            contentClassName ?? "flex flex-col gap-6 px-5 py-6 md:px-8",
          )}
        >
          {children ?? <Outlet />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
