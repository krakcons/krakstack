import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { RichTextEditor } from "./react";
import { richTextPlainText } from "@/lib/rich-text/model";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { richTextExample } from "./index.preview";

export const Preview = () => {
  const example = richTextExample(getLocale() === "fr" ? "fr" : "en");
  const [value, setValue] = useState<JSONContent>(example.value);
  return (
    <div className="space-y-4">
      <RichTextEditor {...example} value={value} onChange={setValue} />
      <p className="text-muted-foreground text-sm">
        {m.email_editor_demo_rich_help()}
      </p>
      <pre className="overflow-auto rounded-lg border p-3 text-xs whitespace-pre-wrap">
        {richTextPlainText(
          value,
          Object.fromEntries(
            example.variables.map(({ key, sample }) => [key, sample]),
          ),
        )}
      </pre>
    </div>
  );
};
