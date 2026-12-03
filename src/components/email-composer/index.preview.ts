import { m } from "@/paraglide/messages";
import { editorMessages } from "@/components/rich-text-editor/index.preview";
import type { EmailComposerSharedProps } from "./schema";

export const emailComposerExample = (locale: "en" | "fr") =>
  ({
    label: m.email_composer_demo_label({}, { locale }),
    value: {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 2 },
          content: [
            {
              type: "text",
              text: m.email_composer_demo_heading({}, { locale }),
            },
          ],
        },
        {
          type: "paragraph",
          content: [
            { type: "text", text: m.email_composer_demo_body({}, { locale }) },
          ],
        },
      ],
    },
    variables: [
      {
        key: "firstName",
        label: m.email_editor_demo_user_variable({}, { locale }),
        type: "text",
        sample: "Alex",
      },
    ],
    locale,
    messages: { [locale]: editorMessages(locale) },
    previewMessages: {
      preview: m.email_composer_demo_preview({}, { locale }),
      text: m.email_composer_demo_text({}, { locale }),
      error: m.email_composer_export_error({}, { locale }),
    },
  }) satisfies EmailComposerSharedProps;
