import type { CodeBlockClassesOverrides } from "./schema";

export const codeBlockClasses = {
  root: "not-prose bg-muted overflow-hidden rounded-md border text-[var(--th-token)]",
  header:
    "bg-background border-border/60 flex items-center justify-between border-b px-3 py-2",
  language: "text-muted-foreground font-mono text-xs",
  viewport:
    "max-h-full overflow-auto font-mono text-[0.875rem] leading-[1.625]",
} as const;

export const resolveCodeBlockClasses = (
  overrides?: CodeBlockClassesOverrides,
) => ({
  ...codeBlockClasses,
  ...overrides,
});
