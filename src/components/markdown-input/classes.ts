export const markdownInputClasses = {
  root: "not-prose relative rounded-lg border bg-background text-foreground",
  toolbar:
    "flex flex-wrap items-center gap-1 rounded-t-lg border-b bg-muted/25 p-1.5",
  group: "flex items-center gap-0.5",
  separator: "mx-1 h-5 border-l",
  pressedFormat: "aria-pressed:bg-accent aria-pressed:text-accent-foreground",
  // Match CodeBlock's header padding, divider and renderer-specific copy button.
  codeHeaderReact:
    "[--markdown-input-code-header-height:calc(var(--spacing)*12+1px)]",
  codeHeaderHtml:
    "[--markdown-input-code-header-height:calc(var(--spacing)*12.5+1px)]",
  codeHeader:
    "pointer-events-none absolute flex h-[var(--markdown-input-code-header-height)] items-center rounded-t-[calc(var(--radius)-3px)] border-b border-border/60 bg-background px-3",
  codeLanguage:
    "pointer-events-auto max-w-full appearance-none rounded-md border bg-background py-0.5 ps-2 pe-7 font-mono text-xs text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring forced-colors:appearance-auto",
  codeLanguageChevron:
    "pointer-events-none absolute end-2 top-1/2 size-3 -translate-y-1/2 text-muted-foreground forced-colors:hidden",
  floating:
    "fixed inset-auto z-50 m-0 max-w-[calc(100vw-0.5rem)] items-center gap-0.5 overflow-visible rounded-md border bg-popover p-1 text-popover-foreground shadow-md open:flex",
  menu: "fixed inset-auto z-50 m-0 max-h-64 w-60 max-w-[calc(100vw-0.5rem)] overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
  menuQuery: "truncate border-b px-2 py-1 text-xs text-muted-foreground",
  variableToken: "ml-auto min-w-0 truncate text-xs text-muted-foreground",
  option:
    "w-full justify-start data-[active]:bg-accent data-[active]:text-accent-foreground",
  checkbox:
    "absolute -start-6 top-[calc((1lh-1rem)/2)] size-4 cursor-pointer accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
  linkForm:
    "fixed inset-auto z-50 m-0 w-80 max-w-[calc(100vw-0.5rem)] flex-wrap items-center gap-2 rounded-md border bg-popover p-2 text-popover-foreground shadow-md open:flex data-[above]:-translate-y-full",
  notice: "px-4 pt-3 text-sm text-muted-foreground",
  slashHint:
    "pointer-events-none absolute -translate-y-1/2 text-base leading-relaxed text-muted-foreground select-none",
  surface:
    "relative min-h-36 px-4 py-3 text-base leading-relaxed wrap-break-word whitespace-pre-wrap outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring " +
    "before:pointer-events-none before:absolute before:start-4 before:top-3 before:text-muted-foreground before:content-[attr(data-placeholder)] " +
    "has-[[data-heading-placeholder]]:before:hidden " +
    "[&_[data-heading-placeholder]]:relative [&_[data-heading-placeholder]]:before:pointer-events-none [&_[data-heading-placeholder]]:before:absolute [&_[data-heading-placeholder]]:before:start-0 [&_[data-heading-placeholder]]:before:top-0 [&_[data-heading-placeholder]]:before:text-muted-foreground [&_[data-heading-placeholder]]:before:content-[attr(data-heading-placeholder)/''] " +
    "[&_:is(h1,h2,h3,h4,h5,h6,p,ul,ol,li,pre,blockquote,hr)]:my-0! [&>*:nth-child(n+2)]:mt-3! [&>:is(h1,h2,h3,h4,h5,h6):nth-child(n+2)]:mt-5! [&_li+li]:mt-0.5! [&_li>p+p]:mt-2! " +
    "[&_h1]:text-3xl! sm:[&_h1]:text-4xl! [&_h2]:text-2xl! [&_h3]:text-xl! " +
    "[&_:is(h1,h2)]:font-bold! [&_:is(h3,h4,h5,h6)]:font-semibold! [&_:is(h1,h2,h3)]:tracking-tight " +
    "[&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:pl-6 [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 " +
    "[&_a]:text-primary [&_a]:underline [&_pre]:overflow-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:text-sm [&_pre]:leading-[1.625] " +
    "[&[contenteditable=true]_pre]:border [&[contenteditable=true][data-code-language]_pre]:pt-[calc(var(--markdown-input-code-header-height)+var(--spacing)*4)] [&_pre_code]:p-0 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_hr]:border-t " +
    "[&_li:has(>input[data-markdown-task],>:is(p,div)>input[data-markdown-task])]:relative [&_li:has(>input[data-markdown-task],>:is(p,div)>input[data-markdown-task])]:min-h-[1lh] [&_li:has(>input[data-markdown-task],>:is(p,div)>input[data-markdown-task])]:list-none " +
    "[&_li:has(>input[data-markdown-task])>p:first-of-type]:inline " +
    "[&_table]:text-left [&_:is(td,th)]:border [&_:is(td,th)]:px-2",
};
