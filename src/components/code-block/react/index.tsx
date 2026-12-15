import { CopyButton } from "@/components/ui/copy-button";
import { highlight } from "@tanstack/highlight";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { resolveCodeBlockClasses } from "../classes";
import { codeBlockMessages, codeLanguage, codeThemeCss } from "../index";
import type { CodeBlockProps } from "../schema";

export { codeBlockMessages } from "../index";
export type {
  CodeBlockMessages,
  CodeBlockMessageTranslations,
  CodeBlockProps,
} from "../schema";

export function CodeBlock({
  classes: classOverrides,
  code,
  language = "text",
  locale: localeOverride,
  messages,
}: CodeBlockProps) {
  const codeBlockClasses = resolveCodeBlockClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const normalizedLanguage = codeLanguage(language);
  const highlighted = highlight(code, { lang: normalizedLanguage });

  const labels = codeBlockMessages(locale, messages);

  return (
    <div className={codeBlockClasses.root} data-code-theme>
      <style>{codeThemeCss}</style>
      <div className={codeBlockClasses.header}>
        <span className={codeBlockClasses.language}>{highlighted.lang}</span>
        <CopyButton
          value={code}
          valueDescription={labels.codeDescription(highlighted.lang)}
          variant="ghost"
          locale={locale}
          messages={{ [locale]: labels }}
        />
      </div>
      <div
        className={codeBlockClasses.viewport}
        dangerouslySetInnerHTML={{ __html: highlighted.html }}
      />
    </div>
  );
}
