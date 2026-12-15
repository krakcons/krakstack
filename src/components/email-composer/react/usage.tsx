import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { EmailComposer } from "@krak-stack/registry/email-composer/react";

export const ComposeEmail = () => {
  const [value, setValue] = useState<JSONContent>({
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "Welcome!" }] },
    ],
  });

  return (
    <EmailComposer
      label="Email message"
      value={value}
      onChange={setValue}
      variables={[
        { key: "firstName", label: "First name", type: "text", sample: "Alex" },
      ]}
    />
  );
};
