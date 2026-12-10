import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Accordion, AccordionItem } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type AccordionParts = Component.Headless.Parts<typeof Accordion>;
type AccordionItemParts = Component.Headless.Parts<typeof AccordionItem>;

const variants = {
  default: "",
  card: "overflow-hidden rounded-lg border bg-card shadow-sm",
  separated: "grid gap-2",
} as const;

export type AccordionVariant = keyof typeof variants;

interface ClassOption {
  readonly class?: string | undefined;
}

/** The `<div>` around the items. `variant` also restyles the items, triggers and content inside it. */
export const AccordionRoot = <Msg>(
  h: Html.H<Msg>,
  accordion: AccordionParts,
  options: ClassOption & {
    readonly variant?: AccordionVariant | undefined;
  } = {},
) =>
  accordion.root(
    h.div
      .class(
        cn(
          "group/accordion w-full",
          variants[options.variant ?? "default"],
          options.class,
        ),
      )
      .attr("data-variant", options.variant ?? "default"),
  );

/** The `<div>` around one item's header and panel. */
export const AccordionItemRoot = <Msg>(
  h: Html.H<Msg>,
  item: AccordionItemParts,
  options: ClassOption = {},
) =>
  item.root(
    h.div.class(
      cn(
        "border-b group-data-[variant=card]/accordion:last:border-b-0 " +
          "group-data-[variant=separated]/accordion:rounded-md group-data-[variant=separated]/accordion:border " +
          "group-data-[variant=separated]/accordion:bg-card group-data-[variant=separated]/accordion:transition-colors " +
          "group-data-[variant=separated]/accordion:duration-150 " +
          "group-data-[variant=separated]/accordion:data-[open]:border-brand " +
          "group-data-[variant=separated]/accordion:data-[open]:bg-brand-wash",
        options.class,
      ),
    ),
  );

/** The heading around the trigger. An `<h3>`: pass the trigger as its child. */
export const AccordionHeader = <Msg>(
  h: Html.H<Msg>,
  item: AccordionItemParts,
  options: ClassOption = {},
) => item.header(h.h3.class(cn("m-0 flex", options.class)));

/** The button that opens and closes the item, with a chevron drawn by `::after`. */
export const AccordionTrigger = <Msg>(
  h: Html.H<Msg>,
  item: AccordionItemParts,
  options: ClassOption = {},
) =>
  item.trigger(
    h.button.class(
      cn(
        "text-foreground flex w-full flex-1 items-center gap-2.5 rounded-xs py-3.5 text-left text-sm font-medium " +
          "underline-offset-4 hover:underline data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 " +
          "[&_svg]:text-muted-foreground data-[disabled]:no-underline [&_svg]:size-4 [&_svg]:shrink-0 " +
          "after:mr-1 after:mb-1 after:ml-auto after:size-[7px] after:shrink-0 after:rotate-45 after:border-r-[1.5px] " +
          "after:border-muted-foreground after:border-b-[1.5px] after:transition-transform after:duration-200 " +
          "data-[panel-open]:after:mt-1 data-[panel-open]:after:mb-0 data-[panel-open]:after:rotate-[225deg] " +
          "group-data-[variant=card]/accordion:rounded-none group-data-[variant=card]/accordion:px-4 " +
          "group-data-[variant=card]/accordion:hover:bg-muted group-data-[variant=card]/accordion:-outline-offset-2 " +
          "group-data-[variant=card]/accordion:hover:no-underline " +
          "group-data-[variant=separated]/accordion:rounded-md group-data-[variant=separated]/accordion:px-3.5 " +
          "group-data-[variant=separated]/accordion:py-3 group-data-[variant=separated]/accordion:hover:no-underline",
        options.class,
      ),
    ),
  );

/**
 * The panel, whose height animates from the kit's `--accordion-panel-height`.
 * `undefined` once it has closed, so chain with `?.children(...)`.
 */
export const AccordionPanel = <Msg>(
  h: Html.H<Msg>,
  item: AccordionItemParts,
  options: ClassOption = {},
) =>
  item.panel(
    h.div.class(
      cn(
        "text-muted-foreground h-[var(--accordion-panel-height)] overflow-hidden text-[13px] leading-relaxed " +
          "transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0",
        options.class,
      ),
    ),
  );

/** The padding inside a panel. The panel itself has none, so it can shrink to nothing. */
export const AccordionContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {},
) =>
  h.div.class(
    cn(
      "pr-6 pb-3.5 group-data-[variant=card]/accordion:px-4 [&_p]:m-0 [&_p+p]:mt-2 " +
        "group-data-[variant=card]/accordion:pb-4 group-data-[variant=separated]/accordion:px-3.5",
      options.class,
    ),
  );
