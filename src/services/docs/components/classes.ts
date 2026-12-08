export const docsArticleClasses = {
  container: "@container/docs-article mx-auto w-full max-w-6xl",
  grid: "grid min-w-0 gap-x-10 @3xl/docs-article:grid-cols-[minmax(0,1fr)_13rem]",
  inlineToc:
    "group mb-8 overflow-hidden rounded-lg border @3xl/docs-article:hidden",
  tocTrigger:
    "flex w-full cursor-pointer list-none items-center justify-between gap-3 p-4 text-left text-sm font-semibold [&::-webkit-details-marker]:hidden",
  tocChevron:
    "text-muted-foreground shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none",
  tocPanel: "px-4 pt-1 pb-4",
  tocList: "border-border border-l",
  tocLink:
    "text-muted-foreground hover:text-foreground block py-1.5 pr-2 text-sm leading-5 wrap-break-word transition-colors",
  tocLinkLevel: { 2: "pl-4", 3: "pl-6" },
  sidebarToc:
    "sticky top-20 hidden max-h-[calc(100svh-5rem)] self-start overflow-y-auto @3xl/docs-article:block",
} as const;

export const docsFooterClasses = {
  footer: "mt-12 grid gap-6 border-t pt-6",
  source: "text-muted-foreground w-fit text-sm underline",
  nav: "grid gap-3 sm:grid-cols-2",
  card: "hover:bg-muted/50 focus-visible:ring-ring rounded-lg border p-4 transition-colors focus-visible:ring-2 focus-visible:outline-none",
  next: "text-right sm:col-start-2",
  label:
    "text-muted-foreground flex items-center gap-1 text-xs font-medium uppercase",
  icon: "size-3.5 shrink-0",
  title: "mt-1 block font-semibold wrap-break-word",
} as const;
