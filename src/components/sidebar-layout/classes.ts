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
