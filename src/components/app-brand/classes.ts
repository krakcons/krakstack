import { cn } from "@/lib/utils";
import type { AppBrandSharedProps } from "./schema";

export const appBrandClasses = (
  { className, classNames, classes, variant }: AppBrandSharedProps,
  hasImage: boolean,
) => {
  const sidebar = variant === "sidebar";
  return {
    root: [
      classes?.root ??
        [
          "flex min-w-0 items-center gap-2 text-foreground hover:text-foreground",
          sidebar &&
            "p-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0",
        ]
          .filter(Boolean)
          .join(" "),
      className,
    ]
      .filter(Boolean)
      .join(" "),
    visual: cn(
      classes?.visual ??
        cn(
          "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md",
          hasImage
            ? "bg-background border"
            : sidebar
              ? "bg-sidebar-primary"
              : "bg-primary",
        ),
      classNames?.visual,
    ),
    image: cn(classes?.image ?? "size-full object-cover", classNames?.image),
    icon: cn(classes?.icon ?? "size-4", classNames?.icon),
    iconColor: sidebar
      ? "var(--sidebar-primary-foreground)"
      : "var(--primary-foreground)",
    content: cn(
      classes?.content ??
        cn(
          "flex min-w-0 flex-col leading-tight",
          sidebar && "group-data-[collapsible=icon]:hidden",
        ),
      classNames?.content,
    ),
    label: cn(
      classes?.label ?? "truncate font-semibold tracking-tight",
      classNames?.label,
    ),
    subtitle: cn(
      classes?.subtitle ?? "text-muted-foreground truncate text-xs",
      classNames?.subtitle,
    ),
  };
};
