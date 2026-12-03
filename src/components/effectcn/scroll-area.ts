// From https://effectcn.com/r/scroll-area.json, with Effect 4.2 imports.
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { ScrollArea } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type Parts = Component.Headless.Parts<typeof ScrollArea>;
type ClassOption = { readonly class?: string | undefined };

export const ScrollAreaRoot = <Msg>(
  h: Html.H<Msg>,
  area: Parts,
  options: ClassOption = {},
) =>
  area.root(
    h.div.class(
      cn("bg-background overflow-hidden rounded-md border", options.class),
    ),
  );

export const ScrollAreaViewport = <Msg>(
  h: Html.H<Msg>,
  area: Parts,
  options: ClassOption = {},
) =>
  area.viewport(
    h.div.class(
      cn(
        "size-full overscroll-contain rounded-[inherit] -outline-offset-2 [&::-webkit-scrollbar]:hidden",
        options.class,
      ),
    ),
  );

export const ScrollAreaContent = <Msg>(
  h: Html.H<Msg>,
  area: Parts,
  options: ClassOption = {},
) => area.content(h.div.class(cn(options.class)));

export const ScrollAreaScrollbar = <Msg>(h: Html.H<Msg>, area: Parts) =>
  area.scrollbar({
    orientation: "vertical",
    element: h.div.class(
      "z-10 flex w-2.5 touch-none p-0.5 opacity-0 transition-opacity duration-150 select-none data-[hovering]:opacity-100 data-[scrolling]:opacity-100",
    ),
    thumb: h.div.class(
      "flex-1 rounded-full bg-foreground/25 transition-colors duration-150 hover:bg-foreground/40 data-[scrolling]:bg-foreground/40",
    ),
  });
