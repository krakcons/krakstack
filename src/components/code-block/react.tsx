import { CopyButton } from "@/components/ui/copy-button";
import { highlight } from "@tanstack/highlight";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { codeBlockMessages, codeLanguage, codeThemeCss } from "./index";
import type { CodeBlockProps } from "./schema";

export { codeBlockMessages } from "./index";
export type {
  CodeBlockMessages,
  CodeBlockMessageTranslations,
  CodeBlockProps,
} from "./schema";

export function CodeBlock({
  code,
  language = "text",
  locale: localeOverride,
  messages,
}: CodeBlockProps) {
  const locale = useKrakstackLocale(localeOverride);
  const normalizedLanguage = codeLanguage(language);
  const highlighted = highlight(code, { lang: normalizedLanguage });

  const labels = codeBlockMessages(locale, messages);

  return (
    <div
      className="not-prose bg-muted overflow-hidden rounded-md border text-[var(--th-token)]"
      data-code-theme
    >
      <style>{codeThemeCss}</style>
      <div className="bg-background border-border/60 flex items-center justify-between border-b px-3 py-2">
        <span className="text-muted-foreground font-mono text-xs">
          {highlighted.lang}
        </span>
        <CopyButton
          value={code}
          valueDescription={labels.codeDescription(highlighted.lang)}
          variant="secondary"
          locale={locale}
          messages={{ [locale]: labels }}
        />
      </div>
      <div
        className="max-h-full overflow-auto font-mono text-[0.875rem] leading-[1.625]"
        dangerouslySetInnerHTML={{ __html: highlighted.html }}
      />
    </div>
  );
}
