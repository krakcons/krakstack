import { useState } from "react";
import type { JSONContent } from "@tiptap/core";
import { EmailComposer } from "./react";
import { getLocale } from "@/paraglide/runtime";
import { emailComposerExample } from "./index.preview";

export const Preview = () => {
  const example = emailComposerExample(getLocale() === "fr" ? "fr" : "en");
  const [value, setValue] = useState<JSONContent>(example.value);
  return (
    <div className="space-y-4">
      <EmailComposer {...example} value={value} onChange={setValue} />
    </div>
  );
};
