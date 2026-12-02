import { cn } from "@/lib/utils";
import type { AppBrandSharedProps } from "./schema";

export const appBrandClasses = (
  { className, classNames, variant }: AppBrandSharedProps,
  hasImage: boolean,
) => {
  const sidebar = variant === "sidebar";
  return {
    root: [
      "flex min-w-0 items-center gap-2 text-foreground hover:text-foreground",
      sidebar &&
        "p-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0",
      className,
    ]
      .filter(Boolean)
      .join(" "),
    visual: cn(
      "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md",
      hasImage
        ? "bg-background border"
        : sidebar
          ? "bg-sidebar-primary"
          : "bg-primary",
      classNames?.visual,
    ),
    image: cn("size-full object-cover", classNames?.image),
    icon: cn("size-4", classNames?.icon),
    iconColor: sidebar
      ? "var(--sidebar-primary-foreground)"
      : "var(--primary-foreground)",
    content: cn(
      "flex min-w-0 flex-col leading-tight",
      sidebar && "group-data-[collapsible=icon]:hidden",
      classNames?.content,
    ),
    label: cn("truncate font-semibold tracking-tight", classNames?.label),
    subtitle: cn(
      "text-muted-foreground truncate text-xs",
      classNames?.subtitle,
    ),
  };
};
