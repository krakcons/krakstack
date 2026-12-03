// Root and indicator from https://effectcn.com/r/checkbox.json.
// Compatibility: Effect 4.2 imports and the app's cn helper.
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Checkbox } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type Parts = Component.Headless.Parts<typeof Checkbox>;
type ClassOption = { readonly class?: string | undefined };

export const CheckboxRoot = <Msg>(
  h: Html.H<Msg>,
  checkbox: Parts,
  options: ClassOption = {},
) =>
  checkbox.root(
    h.button.class(
      cn(
        "border-input bg-background inline-grid size-4 shrink-0 place-items-center rounded-xs border p-0 " +
          "text-brand-foreground hover:border-muted-foreground shadow-sm transition-colors duration-150 " +
          "data-[checked]:border-brand data-[checked]:bg-brand " +
          "data-[indeterminate]:border-brand data-[indeterminate]:bg-brand " +
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[readonly]:cursor-default",
        options.class,
      ),
    ),
  );

export const CheckboxIndicator = <Msg>(
  h: Html.H<Msg>,
  checkbox: Parts,
  options: ClassOption = {},
) =>
  checkbox.indicator(
    h.span.class(
      cn(
        "-mt-0.5 h-[5px] w-[9px] -rotate-45 border-b-[1.5px] border-l-[1.5px] border-current " +
          "data-[unchecked]:hidden " +
          "data-[indeterminate]:mt-0 data-[indeterminate]:h-0 data-[indeterminate]:w-2 " +
          "data-[indeterminate]:rotate-0 data-[indeterminate]:border-l-0",
        options.class,
      ),
    ),
  );
