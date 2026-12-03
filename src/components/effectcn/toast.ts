// From https://effectcn.com/r/toast.json, adapted to Effect 4.2 and the app theme.
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { ToastItem, ToastProvider } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type Parts = Component.Headless.Parts<typeof ToastProvider>;
type ClassOption = { class?: string | undefined };

const positions = {
  "top-left": "inset-[1rem_auto_auto_1rem] [--toast-direction:1]",
  "top-center": "inset-[1rem_0_auto_0] mx-auto [--toast-direction:1]",
  "top-right": "inset-[1rem_1rem_auto_auto] [--toast-direction:1]",
  "bottom-left": "inset-[auto_auto_1rem_1rem] [--toast-direction:-1]",
  "bottom-center": "inset-[auto_0_1rem_0] mx-auto [--toast-direction:-1]",
  "bottom-right": "inset-[auto_1rem_1rem_auto] [--toast-direction:-1]",
} as const;

export const ToastViewport = <Msg>(
  h: Html.H<Msg>,
  provider: Parts,
  options: ClassOption & { position: keyof typeof positions; label: string },
) =>
  provider.viewport(
    h.div
      .class(
        cn(
          "group/toasts text-foreground pointer-events-none fixed z-[100] m-0 h-[var(--toast-frontmost-height,0px)] w-[356px] max-w-[calc(100vw-2rem)] overflow-visible border-0 bg-transparent p-0 outline-none [--toast-gap:10px] [--toast-peek:12px]",
          positions[options.position],
          options.class,
        ),
      )
      .attrs({
        "data-slot": "toast-viewport",
        "data-position": options.position,
        "data-side": options.position.startsWith("top") ? "top" : "bottom",
        "aria-label": options.label,
      }),
  );

export const Toast = <Msg>(
  h: Html.H<Msg>,
  provider: Parts,
  toast: ToastItem,
  options: ClassOption = {},
) =>
  provider.root({
    element: h.div
      .attr("data-slot", "toast")
      .class(
        cn(
          "bg-popover text-foreground pointer-events-auto absolute inset-x-0 bottom-0 z-[calc(100_-_var(--toast-index,0))] box-border h-[var(--toast-frontmost-height,auto)] origin-bottom rounded-md border text-[13px] leading-snug shadow-lg",
          "group-data-[side=top]/toasts:top-0 group-data-[side=top]/toasts:bottom-auto group-data-[side=top]/toasts:origin-top",
          "[--toast-stack-y:calc(var(--toast-index,0)_*_var(--toast-peek)_*_var(--toast-direction))]",
          "[translate:var(--toast-swipe-movement-x,0px)_calc(var(--toast-stack-y)_+_var(--toast-swipe-movement-y,0px))]",
          "scale-[calc(1_-_var(--toast-index,0)_*_0.05)] transition-[translate,scale,opacity,height] duration-200 ease-out data-[swiping]:transition-none motion-reduce:transition-none",
          "after:absolute after:inset-x-0 after:-inset-y-[var(--toast-gap)] after:-z-10 after:content-['']",
          "data-[expanded]:h-[var(--toast-height,auto)] data-[expanded]:scale-100",
          "data-[expanded]:[--toast-stack-y:calc((var(--toast-offset-y,0px)_+_var(--toast-index,0)_*_var(--toast-gap))_*_var(--toast-direction))]",
          "data-[starting-style]:opacity-0 data-[starting-style]:[--toast-stack-y:calc(var(--toast-direction)_*_-24px)]",
          "data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[limited]:pointer-events-none data-[limited]:opacity-0",
          options.class,
        ),
      ),
    toast,
  });

export const ToastContent = <Msg>(
  h: Html.H<Msg>,
  provider: Parts,
  toast: ToastItem,
  options: ClassOption = {},
) =>
  provider.content({
    element: h.div
      .attr("data-slot", "toast-content")
      .class(
        cn(
          "bg-popover flex h-full items-start gap-2.5 overflow-hidden rounded-[inherit] px-3.5 py-3 transition-opacity duration-200 data-[behind]:not-data-[expanded]:opacity-0 motion-reduce:transition-none",
          options.class,
        ),
      ),
    toast,
  });

export const ToastText = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .attr("data-slot", "toast-body")
    .class(
      cn("grid min-w-0 flex-1 gap-0.5 [overflow-wrap:anywhere]", options.class),
    );

export const ToastTitle = <Msg>(
  h: Html.H<Msg>,
  provider: Parts,
  toast: ToastItem,
  options: ClassOption = {},
) =>
  provider
    .title({
      element: h.div
        .attr("data-slot", "toast-title")
        .class(cn("font-medium", options.class)),
      toast,
    })
    .children(toast.title);

export const ToastDescription = <Msg>(
  h: Html.H<Msg>,
  provider: Parts,
  toast: ToastItem,
  options: ClassOption = {},
) =>
  provider
    .description({
      element: h.div
        .attr("data-slot", "toast-description")
        .class(cn("text-muted-foreground", options.class)),
      toast,
    })
    .children(toast.description);

export const ToastAction = <Msg>(
  h: Html.H<Msg>,
  provider: Parts,
  toast: ToastItem,
  options: ClassOption = {},
) =>
  provider.action({
    element: h.button
      .attr("data-slot", "toast-action")
      .class(
        cn(
          "bg-primary text-primary-foreground inline-flex h-6.5 w-fit shrink-0 items-center rounded-sm px-2.5 text-xs font-medium transition-opacity duration-150 hover:opacity-85",
          options.class,
        ),
      ),
    toast,
  });

export const ToastClose = <Msg>(
  h: Html.H<Msg>,
  provider: Parts,
  toast: ToastItem,
  options: ClassOption & { label: string },
) =>
  provider.close({
    element: h.button
      .attrs({ "data-slot": "toast-close", "aria-label": options.label })
      .class(
        cn(
          "text-muted-foreground hover:bg-accent hover:text-foreground -mt-0.5 -mr-1 inline-flex size-5.5 shrink-0 items-center justify-center rounded-sm transition-colors duration-150",
          options.class,
        ),
      ),
    toast,
  });
