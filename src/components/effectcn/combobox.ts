// Popup-input parts from https://effectcn.com/r/combobox.json.
// Compatibility: Effect 4.2 imports and the app's cn helper.
// Feature extension: the popup trigger accepts a host-provided value label.
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Combobox } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type Parts = Component.Headless.Parts<typeof Combobox>;
type ClassOption = { readonly class?: string | undefined };

const icon = <Msg>(h: Html.H<Msg>, path: string) =>
  h
    .el("svg")
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.el("path").attr("d", path));

export const ComboboxButton = <Msg>(
  h: Html.H<Msg>,
  combobox: Parts,
  options: ClassOption & {
    readonly value?: string | undefined;
    readonly valueClass?: string | undefined;
  } = {},
) =>
  combobox
    .trigger(
      h.button.class(
        cn(
          "border-input bg-background text-foreground hover:bg-accent data-[popup-open]:bg-accent inline-flex h-8.5 w-56 items-center justify-between gap-2 rounded-md border pr-2 pl-3 text-start text-[13px] whitespace-nowrap shadow-sm transition-colors duration-150 select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:size-3.5",
          options.class,
        ),
      ),
    )
    .children(
      options.value === undefined
        ? combobox.value(
            h.span.class(
              "min-w-0 truncate data-[placeholder]:text-muted-foreground",
            ),
          )
        : h.span
            .class(
              cn(
                "data-[placeholder]:text-muted-foreground min-w-0 truncate",
                options.valueClass,
              ),
            )
            .children(options.value),
      combobox
        .icon(
          h.span.class(
            "grid shrink-0 place-items-center text-muted-foreground",
          ),
        )
        .children(icon(h, "M7 15l5 5 5-5M7 9l5-5 5 5")),
    );

export const ComboboxClear = <Msg>(
  h: Html.H<Msg>,
  combobox: Parts,
  options: ClassOption = {},
) =>
  combobox
    .clear({
      element: h.button.class(
        cn(
          "text-muted-foreground hover:bg-accent hover:text-foreground grid size-6 shrink-0 place-items-center rounded-sm transition-colors duration-150 data-[disabled]:pointer-events-none [&_svg]:size-3.5",
          options.class,
        ),
      ),
    })
    ?.children(icon(h, "M18 6L6 18M6 6l12 12"));

export const ComboboxPositioner = <Msg>(
  h: Html.H<Msg>,
  combobox: Parts,
  options: ClassOption = {},
) => combobox.positioner(h.div.class(cn("outline-none", options.class)));

export const ComboboxPopup = <Msg>(
  h: Html.H<Msg>,
  combobox: Parts,
  options: ClassOption = {},
) =>
  combobox.popup(
    h.div.class(
      cn(
        "bg-popover text-foreground shadow-float box-border flex max-h-[min(var(--available-height),20rem)] w-[var(--anchor-width)] max-w-[var(--available-width)] min-w-48 origin-[var(--transform-origin)] flex-col overflow-hidden rounded-lg border text-[13px] transition-[opacity,scale] duration-150 outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
        options.class,
      ),
    ),
  );

export const ComboboxSearchInput = <Msg>(
  h: Html.H<Msg>,
  combobox: Parts,
  options: ClassOption & { readonly placeholder?: string | undefined } = {},
) =>
  h.div
    .class(
      cn(
        "text-muted-foreground flex shrink-0 items-center border-b pl-3 [&_svg]:size-3.5",
        options.class,
      ),
    )
    .children(
      icon(h, "M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z"),
      combobox.input(
        h.input
          .attrs({
            placeholder: options.placeholder,
            "aria-label": options.placeholder,
          })
          .class(
            "h-9 min-w-0 flex-1 bg-transparent px-2 text-[13px] text-foreground outline-none placeholder:text-muted-foreground",
          ),
      ),
    );

export const ComboboxEmpty = <Msg>(
  h: Html.H<Msg>,
  combobox: Parts,
  options: ClassOption = {},
) =>
  combobox.empty(
    h.div.class(
      cn(
        "text-muted-foreground px-3 py-5 text-center empty:hidden",
        options.class,
      ),
    ),
  );

export const ComboboxItem = <Msg>(
  h: Html.H<Msg>,
  combobox: Parts,
  options: ClassOption & { readonly value: string },
) =>
  combobox.item({
    element: h.div.class(
      cn(
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:text-muted-foreground flex min-h-7.5 cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1 leading-snug select-none data-[disabled]:opacity-60 data-[selected]:font-medium",
        options.class,
      ),
    ),
    value: options.value,
  });

export const ComboboxItemIndicator = <Msg>(
  h: Html.H<Msg>,
  combobox: Parts,
  options: ClassOption & { readonly value: string },
) =>
  combobox.itemIndicator({
    element: h.span.class(
      cn(
        "border-brand mr-1.5 mb-0.5 ml-2.5 h-[9px] w-[5px] shrink-0 rotate-45 border-r-[1.5px] border-b-[1.5px]",
        options.class,
      ),
    ),
    value: options.value,
  });
