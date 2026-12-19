export const markdownTitleClass =
  "text-3xl font-bold tracking-tight sm:text-4xl";
export const markdownTabListClass =
  "w-full min-w-0 justify-start overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)]";

export const markdownClass = [
  "text-[0.98rem] leading-7 [&_[data-markdown-prose]_p]:my-5 [&_[data-markdown-prose]_hr]:my-5",
  "[&_[data-markdown-prose]_h1]:mb-5 [&_[data-markdown-prose]_h1]:text-3xl [&_[data-markdown-prose]_h1]:font-bold [&_[data-markdown-prose]_h1]:tracking-tight sm:[&_[data-markdown-prose]_h1]:text-4xl",
  // Scope section styling to Markdown's permalink headings, including inside tabs.
  "[&_[data-markdown-prose]_h2:where(:has(>a[aria-hidden=true]))]:mt-8 [&_[data-markdown-prose]_h2:where(:has(>a[aria-hidden=true]))]:scroll-mt-20 [&_[data-markdown-prose]_h2:where(:has(>a[aria-hidden=true]))]:text-2xl [&_[data-markdown-prose]_h2:where(:has(>a[aria-hidden=true]))]:font-bold [&_[data-markdown-prose]_h2:where(:has(>a[aria-hidden=true]))]:tracking-tight",
  // Only a heading that opens the body is flush; each code block starts a new prose wrapper.
  "[&>div:first-child>h2:first-child]:mt-0",
  "[&_[data-markdown-prose]_h3]:mt-8 [&_[data-markdown-prose]_h3]:scroll-mt-20 [&_[data-markdown-prose]_h3]:text-xl [&_[data-markdown-prose]_h3]:font-semibold [&_[data-markdown-prose]_h3]:tracking-tight",
  "[&_[data-markdown-prose]_h4]:mt-3 [&_[data-markdown-prose]_h4]:text-lg [&_[data-markdown-prose]_h4]:font-semibold [&_[data-markdown-prose]_h5]:font-semibold [&_[data-markdown-prose]_h6]:text-muted-foreground [&_[data-markdown-prose]_h6]:font-medium",
  "[&_[data-markdown-prose]_a]:decoration-border [&_[data-markdown-prose]_a]:font-medium [&_[data-markdown-prose]_a]:underline [&_[data-markdown-prose]_a]:decoration-1 [&_[data-markdown-prose]_a]:underline-offset-4 [&_[data-markdown-prose]_a]:transition-colors [&_[data-markdown-prose]_a:hover]:text-primary",
  "[&_[data-markdown-prose]_:is(h2,h3)_a]:text-muted-foreground [&_[data-markdown-prose]_:is(h2,h3)_a]:ml-2 [&_[data-markdown-prose]_:is(h2,h3)_a]:no-underline",
  "[&_[data-markdown-prose]_blockquote]:border-primary/40 [&_[data-markdown-prose]_blockquote]:bg-muted/40 [&_[data-markdown-prose]_blockquote]:my-5 [&_[data-markdown-prose]_blockquote]:rounded-r-lg [&_[data-markdown-prose]_blockquote]:border-l-4 [&_[data-markdown-prose]_blockquote]:px-5 [&_[data-markdown-prose]_blockquote]:py-1",
  "[&_[data-inline-code]]:bg-muted [&_[data-inline-code]]:rounded [&_[data-inline-code]]:px-1.5 [&_[data-inline-code]]:py-0.5 [&_[data-inline-code]]:font-mono [&_[data-inline-code]]:text-[0.875em]",
  "[&_[data-markdown-table]]:overflow-x-auto [&_[data-markdown-table]_table]:w-full [&_[data-markdown-table]_table]:text-sm [&_[data-markdown-table]_:is(td,th)]:border-b [&_[data-markdown-table]_:is(td,th)]:p-2 [&_[data-markdown-table]_th:not([align])]:text-left",
  "[&_[data-markdown-prose]_:is(ul,ol)]:my-5 [&_[data-markdown-prose]_li]:my-1 [&_[data-markdown-prose]_li>:is(ol,ul,p)]:my-2 [&_[data-markdown-prose]_ol]:list-decimal [&_[data-markdown-prose]_ul]:list-disc [&_[data-markdown-prose]_:is(ul,ol)]:ps-6",
  "[&_[data-markdown-task]]:list-none [&_[data-markdown-task]_input]:me-1.5",
].join(" ");
