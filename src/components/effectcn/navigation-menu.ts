import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { NavigationMenu } from "effect/ui/kit"
import { cn } from "@/lib/cn"

/** What a `NavigationMenu`'s `view` closure receives. */
export type NavigationMenuParts = Component.Headless.Parts<typeof NavigationMenu>

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The `<nav>` landmark. `orientation` lays the triggers out in a row or a
 * column: pass the same one to the kit's props, for the arrow keys.
 */
export const NavigationMenuRoot = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption & {
    readonly label: string
    readonly orientation?: "horizontal" | "vertical" | undefined
  }
) =>
  navigationMenu.root(
    h.nav.class(cn("group/navigation-menu text-[13px]", options.class)).attrs({
      "aria-label": options.label,
      "data-orientation": options.orientation ?? "horizontal"
    })
  )

/** The `<ul>` of the triggers and links. */
export const NavigationMenuList = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu.list(
    h.ul.class(cn(
      "m-0 flex list-none items-center gap-1 p-0",
      "group-data-[orientation=vertical]/navigation-menu:flex-col group-data-[orientation=vertical]/navigation-menu:items-stretch",
      "group-data-[orientation=vertical]/navigation-menu:gap-0.5",
      options.class
    ))
  )

/** The `<li>` around one trigger or link. */
export const NavigationMenuItem = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption & { readonly key: string }
) => navigationMenu.item(h.li.key(options.key).class(cn(options.class)))

const itemClasses = cn(
  "flex h-8 items-center gap-1.5 rounded-md px-3 font-medium whitespace-nowrap text-muted-foreground no-underline",
  "outline-none transition-colors duration-150 hover:bg-accent hover:text-accent-foreground",
  "focus-visible:ring-2 focus-visible:ring-ring",
  "group-data-[orientation=vertical]/navigation-menu:w-full",
  "[&_svg]:size-[15px] [&_svg]:shrink-0"
)

/**
 * The button that opens the panel of the item with `value`. Its children
 * come after the label, as `.children("Products", NavigationMenuChevron(h))`.
 */
export const NavigationMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption & { readonly value: string; readonly disabled?: boolean | undefined }
) =>
  navigationMenu.trigger({
    element: h.button.class(cn(
      itemClasses,
      "group/navigation-menu-trigger cursor-default border-0 bg-transparent",
      "data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      options.class
    )),
    value: options.value,
    disabled: options.disabled
  })

/** A small chevron for a trigger, which turns while the trigger's panel is open. */
export const NavigationMenuChevron = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.attr("aria-hidden", "true").class(cn(
    "ml-0.5 size-1.5 shrink-0 translate-y-[-1px] rotate-45 border-r-[1.5px] border-b-[1.5px] border-current opacity-60",
    "transition-transform duration-150 group-data-[popup-open]/navigation-menu-trigger:translate-y-[1px]",
    "group-data-[popup-open]/navigation-menu-trigger:rotate-[225deg]",
    "group-data-[orientation=vertical]/navigation-menu:ml-auto group-data-[orientation=vertical]/navigation-menu:-rotate-45",
    "group-data-[orientation=vertical]/navigation-menu:translate-y-0",
    "group-data-[orientation=vertical]/navigation-menu:group-data-[popup-open]/navigation-menu-trigger:rotate-[135deg]",
    options.class
  ))

/**
 * A link in the list, beside the triggers, or anywhere in a panel. `active`
 * marks the page being shown. A press on it asks to close the open panel.
 */
export const NavigationMenuLink = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption & { readonly href: string; readonly active?: boolean | undefined }
) =>
  navigationMenu.link({
    element: h.a
      .class(cn(itemClasses, "data-[active]:bg-brand-wash data-[active]:text-foreground", options.class))
      .attr("href", options.href),
    active: options.active,
    closeOnClick: true
  })

/**
 * A link in a panel, with a title and a line under it:
 * `.children(h.span.children("Analytics"), h.p.children("..."))`.
 */
export const NavigationMenuPanelLink = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption & { readonly href: string; readonly active?: boolean | undefined }
) =>
  navigationMenu.link({
    element: h.a
      .class(cn(
        "flex flex-col gap-0.5 rounded-md p-3 text-[13px] leading-snug font-medium text-foreground no-underline",
        "outline-none transition-colors duration-150 hover:bg-accent focus-visible:bg-accent",
        "data-[active]:bg-brand-wash",
        "[&_p]:m-0 [&_p]:text-xs [&_p]:font-normal [&_p]:text-muted-foreground",
        options.class
      ))
      .attr("href", options.href),
    active: options.active,
    closeOnClick: true
  })

/** The layer the panel shows in. It is `undefined` while no panel shows: chain with `?.children(...)`. */
export const NavigationMenuPortal = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts) =>
  navigationMenu.portal(h.div)

/** The box the kit places next to the open trigger. The menu's `sideOffset` is its padding. */
export const NavigationMenuPositioner = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption = {}
) =>
  navigationMenu.positioner(h.div.class(cn(
    "z-50 transition-[left,top] duration-150 ease-out data-[instant]:duration-0",
    options.class
  )))

/** The panel's card. It grows and shrinks to the open panel as the pointer moves between triggers. */
export const NavigationMenuPopup = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu.popup(h.div.class(cn(
    "relative origin-[var(--transform-origin)] rounded-lg border bg-popover text-foreground shadow-float",
    "h-[var(--popup-height,auto)] w-[var(--popup-width,auto)]",
    "transition-[opacity,scale,width,height] duration-150 ease-out",
    "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
    "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
    options.class
  )))

/**
 * Around the open item's panel, inside the popup. The last panel fades
 * and slides out the way the pointer came from as the new one comes in.
 */
export const NavigationMenuViewport = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: ClassOption = {}
) =>
  navigationMenu.viewport(h.div.class(cn(
    "relative h-full overflow-hidden rounded-[inherit]",
    "[&>[data-current]]:transition-[opacity,translate] [&>[data-current]]:duration-150",
    "[&>[data-previous]]:transition-[opacity,translate] [&>[data-previous]]:duration-150",
    "[&>[data-current][data-starting-style]]:opacity-0 [&>[data-previous][data-ending-style]]:opacity-0",
    "data-[activation-direction=right]:[&>[data-current][data-starting-style]]:translate-x-8",
    "data-[activation-direction=left]:[&>[data-current][data-starting-style]]:-translate-x-8",
    "data-[activation-direction=right]:[&>[data-previous][data-ending-style]]:-translate-x-8",
    "data-[activation-direction=left]:[&>[data-previous][data-ending-style]]:translate-x-8",
    options.class
  )))

/** A small diamond on the popup's edge, pointing at the open trigger. Leave room with `sideOffset: 10`. */
export const NavigationMenuArrow = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts, options: ClassOption = {}) =>
  navigationMenu.arrow(h.div.class(cn(
    "size-[10px] rotate-45 bg-popover",
    "data-[side=bottom]:-top-[5.5px] data-[side=bottom]:border-t data-[side=bottom]:border-l",
    "data-[side=top]:-bottom-[5.5px] data-[side=top]:border-r data-[side=top]:border-b",
    "data-[side=right]:-left-[5.5px] data-[side=right]:border-b data-[side=right]:border-l",
    "data-[side=left]:-right-[5.5px] data-[side=left]:border-t data-[side=left]:border-r",
    options.class
  )))
