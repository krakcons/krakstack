import type { SupportClassOverrides } from "./schema";

export const defaultSupportClasses = {
  page: "mx-auto grid w-full max-w-xl gap-8 self-start",
  pageHeader: "grid gap-3",
  pageTitle: "m-0 text-[2rem] font-semibold tracking-tight",
  pageDescription: "m-0 text-muted-foreground",
  form: "grid min-w-0 gap-4",
  fieldset: "m-0 grid min-w-0 gap-4 border-0 p-0",
  optional: "font-normal text-muted-foreground",
  message: "grid gap-2",
  actions: "flex flex-wrap justify-end gap-2",
  attachments: "m-0 flex min-w-0 list-none flex-wrap gap-2 p-0",
  attachment:
    "inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md border border-border bg-card py-1 ps-1.5 pe-1 text-xs leading-none text-card-foreground",
  attachmentMedia:
    "grid size-7 shrink-0 place-items-center rounded-sm bg-muted text-foreground",
  filename: "min-w-0 truncate font-medium",
  attach: "relative me-auto w-fit",
  file: "absolute inset-0 size-full cursor-pointer opacity-0",
  alert: "m-0 text-sm text-destructive",
  details: "flex items-center gap-2 text-sm font-medium",
  link: "[overflow-wrap:anywhere] underline underline-offset-4",
  closeAction: "self-start text-start",
  dialogTitle: "flex items-center gap-2",
  statusHeader: "grid gap-1.5",
  statusTitle: "m-0 text-base font-semibold",
  description: "m-0 text-sm leading-normal text-muted-foreground",
  confirmation:
    "flex flex-col items-center gap-3 rounded-md border border-border px-6 py-8 text-center",
  checkBadge:
    "mb-1 grid size-12 place-items-center rounded-full bg-primary/10 text-primary",
} as const;

export const resolveSupportClasses = (classes?: SupportClassOverrides) => ({
  ...defaultSupportClasses,
  ...classes,
});
