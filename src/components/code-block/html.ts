import { Redacted, Schema } from "effect";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";
import { tokenize } from "@tanstack/highlight";
import { renderTokens } from "@tanstack/highlight/core";
import { CopyButton } from "@/components/copy-button/html";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { resolveCodeBlockClasses } from "./classes";
import { codeBlockMessages, codeLanguage, codeThemeCss } from "./index";
import { CodeBlockPropsSchema } from "./schema";

export type {
  CodeBlockMessages,
  CodeBlockMessageTranslations,
  CodeBlockProps,
} from "./schema";

export const CodeBlock = Html.component({
  name: "CodeBlock",
  props: CodeBlockPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  reads: { localeConfig: krakstackLocaleRead },
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const codeBlockClasses = resolveCodeBlockClasses(h.props.classes);
    const { code, language, messages } = h.props;
    const locale = h.props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const { lang, tokens } = tokenize(code, { lang: codeLanguage(language) });
    const labels = codeBlockMessages(locale, messages);
    const render = (
      node: ReturnType<typeof renderTokens>[number],
    ): string | View.Content<never> =>
      node.type === "text"
        ? node.value
        : h.span.class(...node.classNames).children(node.children.map(render));
    return h.div
      .attr("data-code-theme", "")
      .class(codeBlockClasses.root)
      .children(
        h.el("style").children(codeThemeCss),
        h.div.class(codeBlockClasses.header).children(
          h.span.class(codeBlockClasses.language).children(lang),
          CopyButton(h, {
            props: {
              value: Redacted.make(code),
              valueDescription: labels.codeDescription(lang),
              variant: "secondary",
              locale,
              messages: {
                [locale]: {
                  copy: labels.copy,
                  copied: labels.copied,
                  copyFailed: labels.copyFailed,
                },
              },
            },
          }),
        ),
        h.div
          .class(codeBlockClasses.viewport)
          .children(
            h.pre
              .class("th-code")
              .children(
                h.code
                  .class(`language-${lang}`)
                  .children(renderTokens(tokens).map(render)),
              ),
          ),
      );
  },
});
