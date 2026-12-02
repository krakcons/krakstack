// From https://effectcn.com/r/field.json, with Effect 4.2 imports.
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Field } from "effect/ui/kit";
import { cn } from "@/lib/utils";

type Parts = Component.Headless.Parts<typeof Field>;
type ClassOption = { class?: string | undefined };

export const FieldRoot = <Msg>(
  h: Html.H<Msg>,
  field: Parts,
  options: ClassOption = {},
) =>
  field.root(
    h.div.class(cn("flex w-full min-w-0 flex-col gap-1.5", options.class)),
  );

export const FieldLabel = <Msg>(
  h: Html.H<Msg>,
  field: Parts,
  options: ClassOption = {},
) =>
  field.label(
    h.label.class(
      cn(
        "data-[invalid]:text-destructive text-[13px] leading-snug font-medium data-[disabled]:opacity-50",
        options.class,
      ),
    ),
  );

export const FieldError = <Msg>(
  h: Html.H<Msg>,
  field: Parts,
  options: ClassOption = {},
) =>
  field.error(
    h.div.class(cn("text-destructive text-xs leading-normal", options.class)),
  );
