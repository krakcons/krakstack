// Adapted from https://www.effectcn.com/r/menubar.json for Effect 4.2.
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Menu, Menubar } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type MenubarParts = Component.Headless.Parts<typeof Menubar>;
type MenuParts = Component.Headless.Parts<typeof Menu>;

export const MenubarRoot = <Msg>(
  h: Html.H<Msg>,
  menubar: Pick<MenubarParts, "root">,
  className?: string,
) =>
  menubar.root(
    h.div.class(
      cn(
        "group/menubar bg-background inline-flex items-center gap-0.5 rounded-md border p-[3px] shadow-sm",
        "data-[orientation=vertical]:min-w-40 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className,
      ),
    ),
  );

export const MenubarTrigger = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "trigger">,
  label: string,
  className?: string,
) =>
  menu.trigger({
    element: h.button
      .class(
        cn(
          "text-foreground hover:bg-accent hover:text-accent-foreground data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground flex h-7 cursor-default items-center gap-2 rounded-sm px-2.5 text-[13px] font-medium transition-colors duration-150 select-none focus-visible:outline-offset-0 data-[disabled]:pointer-events-none data-[disabled]:opacity-45",
          className,
        ),
      )
      .attr("aria-label", label),
  });
