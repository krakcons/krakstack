import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { RichTextEditor } from "@krak-stack/registry/rich-text-editor/react";

export const MessageEditor = () => {
  const [value, setValue] = useState<JSONContent>({
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "Welcome!" }] },
    ],
  });

  return (
    <RichTextEditor
      label="Message"
      value={value}
      onChange={setValue}
      variables={[
        { key: "firstName", label: "First name", type: "text", sample: "Alex" },
      ]}
    />
  );
};
