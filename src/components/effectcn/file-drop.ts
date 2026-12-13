import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { FileDrop } from "effect/ui/kit"
import { cn } from "@/lib/cn"
import { type ButtonSize, type ButtonVariant, buttonVariants } from "@/components/effectcn/button"

/** What the kit's `FileDrop` passes to its `view` closure. */
export type FileDropParts = Component.Headless.Parts<typeof FileDrop>

/** The drop zone: a dashed box that fills with the brand wash while files are dragged over it. */
export const FileDropZone = <Msg>(
  h: Html.H<Msg>,
  fileDrop: FileDropParts,
  options: { readonly class?: string | undefined } = {}
) =>
  fileDrop.root(
    h.div.class(
      cn(
        "group flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-input " +
          "bg-background px-6 py-8 text-center transition-colors duration-150 " +
          "data-[drag-over]:border-brand data-[drag-over]:bg-brand-wash " +
          "data-[disabled]:cursor-not-allowed data-[disabled]:bg-muted data-[disabled]:opacity-60",
        options.class
      )
    )
  )

/** A round badge for an icon at the top of the zone. */
export const FileDropIcon = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(
    cn(
      "mb-1 inline-grid size-9 place-items-center rounded-full bg-muted text-muted-foreground " +
        "group-data-[drag-over]:text-brand [&_svg]:size-4.5",
      options.class
    )
  )

export const FileDropTitle = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.p.class(cn("m-0 text-[13px] font-medium text-foreground", options.class))

export const FileDropHint = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.p.class(cn("m-0 text-xs text-muted-foreground", options.class))

/** The button that opens the browser's file picker, as a link inside the zone's text. */
export const FileDropTrigger = <Msg>(
  h: Html.H<Msg>,
  fileDrop: FileDropParts,
  options: { readonly class?: string | undefined } = {}
) =>
  fileDrop.trigger(
    h.button.class(
      cn(
        "rounded-xs p-0 font-medium text-foreground underline decoration-muted-foreground/50 underline-offset-4 " +
          "transition-colors duration-150 hover:decoration-current " +
          "data-[disabled]:cursor-not-allowed data-[disabled]:hover:decoration-muted-foreground/50",
        options.class
      )
    )
  )

/** Zone and trigger on one button: press it to browse, or drop files on it. */
export const FileDropButton = <Msg>(
  h: Html.H<Msg>,
  fileDrop: FileDropParts,
  options: {
    readonly variant?: ButtonVariant | undefined
    readonly size?: ButtonSize | undefined
    readonly class?: string | undefined
  } = {}
) =>
  fileDrop.root(
    fileDrop.trigger(
      h.button.class(
        buttonVariants({
          variant: options.variant ?? "outline",
          size: options.size,
          class: cn("data-[drag-over]:border-brand data-[drag-over]:bg-brand-wash", options.class)
        })
      )
    )
  )
