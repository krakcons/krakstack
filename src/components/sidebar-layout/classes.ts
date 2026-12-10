import type { SidebarLayoutClassesOverrides } from "./schema";

export const sidebarLayoutClasses = {
  header: "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
  headerMain: "flex flex-col gap-2",
  headerText: "flex flex-col gap-1",
  title: "text-3xl font-bold tracking-tight",
  description: "text-muted-foreground max-w-2xl text-sm",
  toolbar: "ml-auto flex items-center gap-2",
  content: "isolate",
  desktopViewport: "xl:h-svh xl:min-h-0 xl:overflow-hidden",
} as const;

export const resolveSidebarLayoutClasses = (
  overrides?: SidebarLayoutClassesOverrides,
) => ({
  ...sidebarLayoutClasses,
  ...overrides,
});

export const sidebarBrandHeaderViewportClass = "shrink-0 overflow-x-clip";

export const sidebarBrandHeaderClasses = (
  desktop: boolean,
  collapsed: boolean,
) =>
  desktop
    ? [
        "w-64 [&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:items-start! [&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:justify-start!",
        "[&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:transition-[padding] [&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:duration-200 [&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:ease-in-out motion-reduce:[&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:transition-none",
        collapsed
          ? "[&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:px-0! [&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:pt-1! [&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:pb-3!"
          : "[&>[data-slot=app-brand],&>a>[data-slot=app-brand]]:p-2!",
      ].join(" ")
    : undefined;
