// Presentation from https://effectcn.com/r/file-drop.json.
import type { Html } from "effect/ui/html";
import { cn } from "@/lib/utils";

/** The effectcn drop-zone surface, also usable with a form-owned file input. */
export const fileDropZoneClass =
  "group flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-input " +
  "bg-background px-6 py-8 text-center transition-colors duration-150 " +
  "data-[drag-over]:border-primary data-[drag-over]:bg-primary/5 " +
  "data-[disabled]:cursor-not-allowed data-[disabled]:bg-muted data-[disabled]:opacity-60";

export const FileDropIcon = <Msg>(h: Html.H<Msg>) =>
  h.span.class(
    "mb-1 inline-grid size-9 place-items-center rounded-full bg-muted text-muted-foreground " +
      "group-data-[drag-over]:text-primary [&_svg]:size-4.5",
  );

export const FileDropTitle = <Msg>(h: Html.H<Msg>) =>
  h.p.class("m-0 text-[13px] font-medium text-foreground");

export const FileDropHint = <Msg>(
  h: Html.H<Msg>,
  options: { class?: string } = {},
) => h.p.class(cn("text-muted-foreground m-0 text-xs", options.class));
