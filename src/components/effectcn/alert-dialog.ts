// From https://effectcn.com/r/alert-dialog.json, with Effect 4.2 imports.
import type { Html } from "effect/ui/html";
import type { AlertDialogParts } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type ClassOption = { readonly class?: string | undefined };

export const AlertDialogBackdrop = <Msg>(
  h: Html.H<Msg>,
  dialog: AlertDialogParts,
) =>
  dialog.backdrop(
    h.div.class(
      "fixed inset-0 bg-[color-mix(in_oklab,var(--shadow-color,#000)_45%,transparent)] transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
    ),
  );

export const AlertDialogViewport = <Msg>(
  h: Html.H<Msg>,
  dialog: AlertDialogParts,
) =>
  dialog.viewport(
    h.div.class(
      "pointer-events-none fixed inset-0 grid place-items-center p-4",
    ),
  );

export const AlertDialogPopup = <Msg>(
  h: Html.H<Msg>,
  dialog: AlertDialogParts,
  options: ClassOption = {},
) =>
  dialog.popup(
    h.div.class(
      cn(
        "bg-popover text-foreground pointer-events-auto relative flex max-h-full w-full max-w-[440px] flex-col gap-4 rounded-lg border p-6 text-sm shadow-lg outline-none",
        "transition-[opacity,scale] duration-200 ease-out data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
        options.class,
      ),
    ),
  );

export const AlertDialogHeader = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-col gap-1.5");

export const AlertDialogTitle = <Msg>(
  h: Html.H<Msg>,
  dialog: AlertDialogParts,
) =>
  dialog.title(
    h.h2.class(
      "m-0 border-0 p-0 text-[16px] leading-snug font-semibold tracking-tight",
    ),
  );

export const AlertDialogDescription = <Msg>(
  h: Html.H<Msg>,
  dialog: AlertDialogParts,
) =>
  dialog.description(
    h.p.class(
      "m-0 text-[13px] leading-normal text-muted-foreground [&_code]:rounded-xs [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-foreground",
    ),
  );

export const AlertDialogFooter = <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-center justify-end gap-2");
