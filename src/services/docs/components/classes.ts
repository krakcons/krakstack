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
