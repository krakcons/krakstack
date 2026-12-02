import { useState } from "react";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { richTextFromString, richTextPlainText } from "@/lib/rich-text/model";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { editorMessages } from "./editor-messages";
import type { RichTextVariable } from "@/lib/rich-text/schema";

export const RichTextEditorPreview = () => {
  const locale = getLocale() === "fr" ? "fr" : "en";
  const [value, setValue] = useState(() =>
    richTextFromString(m.email_composer_demo_body({}, { locale })),
  );
  const variables = [
    {
      key: "firstName",
      label: m.email_editor_demo_user_variable({}, { locale }),
      type: "text",
      sample: "Alex",
    },
  ] satisfies RichTextVariable[];
  const previewValues = Object.fromEntries(
    variables.map((variable) => [variable.key, variable.sample]),
  );
  return (
    <div className="space-y-4">
      <RichTextEditor
        messages={{ [locale]: editorMessages(locale) }}
        value={value}
        onChange={setValue}
        variables={variables}
        label={m.email_editor_demo_rich_label()}
        locale={locale}
      />
      <p className="text-muted-foreground text-sm">
        {m.email_editor_demo_rich_help()}
      </p>
      <pre className="overflow-auto rounded-lg border p-3 text-xs whitespace-pre-wrap">
        {richTextPlainText(value, previewValues)}
      </pre>
    </div>
  );
};
