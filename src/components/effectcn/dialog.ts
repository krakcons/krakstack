// From https://effectcn.com/r/dialog.json, with Effect 4.2 imports.
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Dialog } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type Parts = Component.Headless.Parts<typeof Dialog>;
type ClassOption = { class?: string | undefined };

export const DialogBackdrop = <Msg>(
  h: Html.H<Msg>,
  dialog: Parts,
  options: ClassOption = {},
) =>
  dialog.backdrop(
    h.div.class(
      cn(
        "fixed inset-0 bg-[color-mix(in_oklab,var(--shadow-color,#000)_45%,transparent)] transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
        options.class,
      ),
    ),
  );

export const DialogViewport = <Msg>(
  h: Html.H<Msg>,
  dialog: Parts,
  options: ClassOption = {},
) =>
  dialog.viewport(
    h.div.class(
      cn(
        "pointer-events-none fixed inset-0 grid place-items-center p-4",
        options.class,
      ),
    ),
  );

export const DialogPopup = <Msg>(
  h: Html.H<Msg>,
  dialog: Parts,
  options: ClassOption = {},
) =>
  dialog.popup(
    h.div.class(
      cn(
        "bg-popover text-popover-foreground pointer-events-auto relative flex max-h-full w-full max-w-[440px] flex-col gap-4 rounded-lg border p-6 text-sm shadow-lg outline-none",
        "transition-[opacity,scale,translate,filter] duration-200 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
        "data-[nested-dialog-open]:-translate-y-[calc(14px*var(--nested-dialogs))] data-[nested-dialog-open]:scale-[calc(1-0.05*var(--nested-dialogs))] data-[nested-dialog-open]:brightness-95",
        options.class,
      ),
    ),
  );

export const DialogHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex flex-col gap-1.5 pr-6", options.class));

export const DialogTitle = <Msg>(
  h: Html.H<Msg>,
  dialog: Parts,
  options: ClassOption = {},
) =>
  dialog.title(
    h.h2.class(
      cn(
        "m-0 border-0 p-0 text-[16px] leading-snug font-semibold tracking-tight",
        options.class,
      ),
    ),
  );

export const DialogDescription = <Msg>(
  h: Html.H<Msg>,
  dialog: Parts,
  options: ClassOption = {},
) =>
  dialog.description(
    h.p.class(
      cn("text-muted-foreground m-0 text-[13px] leading-normal", options.class),
    ),
  );

export const DialogCloseIcon = <Msg>(
  h: Html.H<Msg>,
  dialog: Parts,
  options: ClassOption & {
    label: string;
    disabled?: boolean | undefined;
    icon?: View.Input<Msg, never>;
  },
) =>
  dialog
    .close(
      h.button
        .class(
          cn(
            "text-muted-foreground hover:bg-accent hover:text-foreground absolute top-3.5 right-3.5 grid size-7 place-items-center rounded-sm transition-colors duration-150 disabled:opacity-50",
            options.class,
          ),
        )
        .attr("aria-label", options.label)
        .disabled(options.disabled === true),
    )
    .children(
      options.icon ??
        h.svg
          .class("size-[15px]")
          .attrs({
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2",
            "stroke-linecap": "round",
            "aria-hidden": "true",
          })
          .children(h.path.attr("d", "M6 6l12 12M18 6L6 18")),
    );
