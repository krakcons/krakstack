import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { EmailComposer } from "@/components/ui/email-composer";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { editorMessages } from "./editor-messages";

export const EmailComposerPreview = () => {
  const locale = getLocale() === "fr" ? "fr" : "en";
  const [value, setValue] = useState<JSONContent>(() => ({
    type: "doc",
    content: [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [
          { type: "text", text: m.email_composer_demo_heading({}, { locale }) },
        ],
      },
      {
        type: "paragraph",
        content: [
          { type: "text", text: m.email_composer_demo_body({}, { locale }) },
        ],
      },
    ],
  }));
  return (
    <div className="space-y-4">
      <EmailComposer
        label={m.email_composer_demo_label({}, { locale })}
        value={value}
        onChange={setValue}
        variables={[
          {
            key: "firstName",
            label: m.email_editor_demo_user_variable({}, { locale }),
            type: "text",
            sample: "Alex",
          },
        ]}
        locale={locale}
        messages={{ [locale]: editorMessages(locale) }}
        previewMessages={{
          preview: m.email_composer_demo_preview({}, { locale }),
          text: m.email_composer_demo_text({}, { locale }),
          error: m.email_composer_export_error({}, { locale }),
        }}
      />
    </div>
  );
};
