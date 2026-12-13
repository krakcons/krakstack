import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Menu, Menubar, MenuTriggerOptions } from "effect/ui/kit"
import { cn } from "@/lib/cn"

type MenubarParts = Component.Headless.Parts<typeof Menubar>
type MenuParts = Component.Headless.Parts<typeof Menu>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The bar. Draw a `Menu` inside it for each menu, with a `MenubarTrigger` and
 * the popup and items from `#ui/menu`. The kit sets `data-orientation`, which
 * turns the bar into a column.
 */
export const MenubarRoot = <Msg>(
  h: Html.H<Msg>,
  menubar: Pick<MenubarParts, "root">,
  options: ClassOption & { readonly label?: string | undefined } = {}
) =>
  menubar.root(
    h.div
      .class(cn(
        "group/menubar inline-flex items-center gap-0.5 rounded-md border bg-background p-[3px] shadow-sm",
        "data-[orientation=vertical]:min-w-40 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        options.class
      ))
      .attr("aria-label", options.label)
  )

/** The trigger of one menu of the bar. In a vertical bar it points at the popup beside it. */
export const MenubarTrigger = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "trigger">,
  options: MenuTriggerOptions & ClassOption = {}
) => {
  const { class: className, ...trigger } = options
  return menu.trigger({
    ...trigger,
    element: h.button.class(cn(
      "flex h-7 cursor-default items-center gap-2 rounded-sm px-2.5 text-[13px] font-medium text-foreground select-none",
      "transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-offset-0",
      "data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-45",
      "group-data-[orientation=vertical]/menubar:w-full",
      "group-data-[orientation=vertical]/menubar:after:ml-auto group-data-[orientation=vertical]/menubar:after:size-1.5",
      "group-data-[orientation=vertical]/menubar:after:rotate-45 group-data-[orientation=vertical]/menubar:after:border-t-[1.5px]",
      "group-data-[orientation=vertical]/menubar:after:border-r-[1.5px] group-data-[orientation=vertical]/menubar:after:border-muted-foreground",
      "group-data-[orientation=vertical]/menubar:after:content-['']",
      className
    ))
  })
}
