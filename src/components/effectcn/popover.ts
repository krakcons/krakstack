// From https://effectcn.com/r/popover.json, with Effect 4.2 imports.
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Popover } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type Parts = Component.Headless.Parts<typeof Popover>;
type ClassOption = { readonly class?: string | undefined };
const sizes = { sm: "w-56", default: "w-72", auto: "w-auto" } as const;

export const PopoverPositioner = <Msg>(
  h: Html.H<Msg>,
  popover: Parts,
  options: ClassOption = {},
) => popover.positioner(h.div.class(cn("z-50 outline-none", options.class)));

export const PopoverPopup = <Msg>(
  h: Html.H<Msg>,
  popover: Parts,
  options: ClassOption & {
    readonly size?: keyof typeof sizes | undefined;
  } = {},
) =>
  popover.popup(
    h.div.class(
      cn(
        "bg-popover relative flex origin-[var(--transform-origin)] flex-col gap-2 rounded-lg border p-4 text-[13px]",
        "text-popover-foreground shadow-md outline-none",
        "h-[var(--popup-height,auto)] transition-[opacity,scale,height] duration-150 ease-out",
        "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
        "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
        "data-[instant]:duration-0",
        sizes[options.size ?? "default"],
        options.class,
      ),
    ),
  );

export const PopoverTitle = <Msg>(
  h: Html.H<Msg>,
  popover: Parts,
  options: ClassOption = {},
) =>
  popover.title(
    h.h2.class(
      cn("m-0 border-0 p-0 text-sm leading-snug font-semibold", options.class),
    ),
  );
