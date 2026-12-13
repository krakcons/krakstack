import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Combobox } from "effect/ui/kit"
import { cn } from "@/lib/cn"

/** What the `view` closure of the kit's `Combobox` receives. */
export type ComboboxParts = Component.Headless.Parts<typeof Combobox>

interface ClassOption {
  readonly class?: string | undefined
}

const icon = <Msg>(h: Html.H<Msg>, path: string) =>
  h.el("svg")
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    })
    .children(h.el("path").attr("d", path))

const iconButton =
  "grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground transition-colors duration-150 " +
  "hover:bg-accent hover:text-foreground data-[disabled]:pointer-events-none [&_svg]:size-3.5"

/** The text above the input, or above the trigger with `inputInPopup`. */
export const ComboboxLabel = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.label(h.div.class(cn("mb-1.5 cursor-default text-[13px] leading-snug font-medium", options.class)))

/** The bordered box around the input and its buttons. The popup is placed against it. */
export const ComboboxInputGroup = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.inputGroup(
    h.div.class(cn(
      "flex min-h-8.5 w-60 items-center rounded-md border border-input bg-background pr-1 shadow-sm",
      "transition-[border-color,box-shadow] duration-150",
      "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/15",
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[readonly]:bg-muted",
      options.class
    ))
  )

/** The text input. Chain `.attr("placeholder", ...)` and an `aria-label` when there is no label. */
export const ComboboxInput = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.input(
    h.input.class(cn(
      "h-8 min-w-0 flex-1 bg-transparent px-3 text-[13px] text-foreground outline-none",
      "placeholder:text-muted-foreground disabled:cursor-not-allowed",
      "group-data-[slot=combobox-chips]/chips:h-6 group-data-[slot=combobox-chips]/chips:min-w-16",
      "group-data-[slot=combobox-chips]/chips:px-1",
      options.class
    ))
  )

/** The button that clears the text and the value. `undefined` while there is nothing to clear. */
export const ComboboxClear = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.clear({ element: h.button.class(cn(iconButton, options.class)) })?.children(
    icon(h, "M18 6L6 18M6 6l12 12")
  )

/** The chevron button at the end of the input group. */
export const ComboboxTrigger = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.trigger(h.button.class(cn(iconButton, options.class))).children(
    combobox.icon(h.span.class("grid place-items-center")).children(icon(h, "M6 9l6 6 6-6"))
  )

/** With `inputInPopup`: the button that is the combobox. It shows the selected label and a chevron. */
export const ComboboxButton = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.trigger(
    h.button.class(cn(
      "inline-flex h-8.5 w-56 items-center justify-between gap-2 rounded-md border border-input bg-background",
      "pr-2 pl-3 text-start text-[13px] whitespace-nowrap text-foreground shadow-sm select-none",
      "transition-colors duration-150 hover:bg-accent data-[popup-open]:bg-accent",
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:size-3.5",
      options.class
    ))
  ).children(
    combobox.value(h.span.class("min-w-0 truncate data-[placeholder]:text-muted-foreground")),
    combobox.icon(h.span.class("grid shrink-0 place-items-center text-muted-foreground")).children(
      icon(h, "M7 15l5 5 5-5M7 9l5-5 5 5")
    )
  )

/** With `multiple`: the row of chips, with the input as its last child. Goes inside the input group. */
export const ComboboxChips = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.chips(
    h.div.attr("data-slot", "combobox-chips").class(
      cn("group/chips flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1 pl-1", options.class)
    )
  )

/** One selected value. Put its label and a `ComboboxChipRemove` inside. */
export const ComboboxChip = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly value: string }
) =>
  combobox.chip({
    element: h.div.class(cn(
      "inline-flex h-6 cursor-default items-center gap-0.5 rounded-sm bg-secondary pr-0.5 pl-2 text-xs font-medium",
      "text-secondary-foreground outline-none select-none focus:bg-brand focus:text-brand-foreground",
      "data-[disabled]:opacity-60",
      options.class
    )),
    value: options.value
  })

export const ComboboxChipRemove = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly value: string; readonly label?: string | undefined }
) =>
  combobox.chipRemove({
    element: h.button
      .attr("aria-label", options.label)
      .class(cn(
        "grid size-5 place-items-center rounded-xs text-current opacity-60 transition-opacity duration-150",
        "hover:opacity-100 [&_svg]:size-3",
        options.class
      )),
    value: options.value
  }).children(icon(h, "M18 6L6 18M6 6l12 12"))

/** The element the kit places, in the top layer. Put `ComboboxPopup` inside. */
export const ComboboxPositioner = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.positioner(h.div.class(cn("outline-none", options.class)))

/** The box under the input: as wide as the input group, at most 20rem tall. */
export const ComboboxPopup = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.popup(
    h.div.class(cn(
      "box-border flex max-h-[min(var(--available-height),20rem)] w-[var(--anchor-width)] min-w-48 flex-col",
      "max-w-[var(--available-width)] overflow-hidden rounded-lg border bg-popover text-[13px] text-foreground",
      "shadow-float outline-none",
      "origin-[var(--transform-origin)] transition-[opacity,scale] duration-150",
      "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
      "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
      options.class
    ))
  )

/** With `inputInPopup`: the search row at the top of the popup, holding the input. */
export const ComboboxSearchInput = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly placeholder?: string | undefined } = {}
) =>
  h.div.class(cn("flex shrink-0 items-center border-b pl-3 text-muted-foreground [&_svg]:size-3.5", options.class))
    .children(
      icon(h, "M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z"),
      combobox.input(
        h.input
          .attrs({ placeholder: options.placeholder, "aria-label": options.placeholder })
          .class(
            "h-9 min-w-0 flex-1 bg-transparent px-2 text-[13px] text-foreground outline-none " +
              "placeholder:text-muted-foreground"
          )
      )
    )

/** The scrolling list of options. */
export const ComboboxList = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.list(
    h.div.class(cn("min-h-0 flex-1 scroll-py-1 overflow-y-auto p-1 outline-none data-[empty]:p-0", options.class))
  )

/** One option. Put its label and a `ComboboxItemIndicator` inside. */
export const ComboboxItem = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly value: string }
) =>
  combobox.item({
    element: h.div.class(cn(
      "flex min-h-7.5 cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1 leading-snug",
      "select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
      "data-[selected]:font-medium data-[disabled]:text-muted-foreground data-[disabled]:opacity-60",
      options.class
    )),
    value: options.value
  })

/** The tick of a selected option. `undefined` for the others. */
export const ComboboxItemIndicator = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly value: string }
) =>
  combobox.itemIndicator({
    element: h.span.class(cn(
      "mr-1.5 mb-0.5 ml-2.5 h-[9px] w-[5px] shrink-0 rotate-45 border-r-[1.5px] border-b-[1.5px] border-brand",
      options.class
    )),
    value: options.value
  })

/** A run of options under a `ComboboxGroupLabel`. `group` is the `group` of the items inside. */
export const ComboboxGroup = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly group: string }
) => combobox.group({ element: h.div.key(options.group).class(cn(options.class)), group: options.group })

export const ComboboxGroupLabel = <Msg>(
  h: Html.H<Msg>,
  combobox: ComboboxParts,
  options: ClassOption & { readonly group: string }
) =>
  combobox.groupLabel({
    element: h.div.class(cn("px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground", options.class)),
    group: options.group
  })

export const ComboboxSeparator = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.separator(h.div.class(cn("-mx-1 my-1 h-px bg-border", options.class)))

/** The message shown while no option matches. Its children are dropped while there are options. */
export const ComboboxEmpty = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.empty(h.div.class(cn("px-3 py-5 text-center text-muted-foreground empty:hidden", options.class)))

/** A live region above the list, for a message such as "Searching…". */
export const ComboboxStatus = <Msg>(h: Html.H<Msg>, combobox: ComboboxParts, options: ClassOption = {}) =>
  combobox.status(h.div.class(cn("px-3 py-2.5 text-muted-foreground empty:hidden", options.class)))

/** A spinner for the input group while results load. */
export const ComboboxSpinner = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.attr("aria-hidden", "true").class(cn(
    "mx-1.5 size-3.5 shrink-0 animate-spin rounded-full border-2 border-muted-foreground border-r-transparent",
    options.class
  ))
