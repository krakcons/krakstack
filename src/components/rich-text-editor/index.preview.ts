import { m } from "@/paraglide/messages";
import type {
  RichTextEditorMessages,
  RichTextEditorSharedProps,
} from "./schema";
import { richTextFromString } from "@/lib/rich-text/model";

export const richTextExample = (locale: "en" | "fr") =>
  ({
    locale,
    label: m.email_editor_demo_rich_label(),
    messages: { [locale]: editorMessages(locale) },
    value: richTextFromString(m.email_composer_demo_body({}, { locale })),
    variables: [
      {
        key: "firstName",
        label: m.email_editor_demo_user_variable({}, { locale }),
        type: "text",
        sample: "Alex",
      },
    ],
  }) satisfies RichTextEditorSharedProps;

export const editorMessages = (
  locale: "en" | "fr",
): RichTextEditorMessages => ({
  bold: m.rich_text_bold({}, { locale }),
  italic: m.rich_text_italic({}, { locale }),
  underline: m.rich_text_underline({}, { locale }),
  undo: m.rich_text_undo({}, { locale }),
  redo: m.rich_text_redo({}, { locale }),
  link: m.rich_text_link({}, { locale }),
  unlink: m.rich_text_unlink({}, { locale }),
  linkUrl: m.rich_text_link_url({}, { locale }),
  apply: m.rich_text_apply({}, { locale }),
  cancel: m.rich_text_cancel({}, { locale }),
  variable: m.rich_text_variable({}, { locale }),
  paragraph: m.rich_text_paragraph({}, { locale }),
  heading: m.rich_text_heading({}, { locale }),
  bullet: m.rich_text_bullet({}, { locale }),
  numbered: m.rich_text_numbered({}, { locale }),
  toolbar: m.rich_text_toolbar({}, { locale }),
  invalid: m.rich_text_invalid({}, { locale }),
  invalidLink: m.rich_text_invalid_link({}, { locale }),
});
