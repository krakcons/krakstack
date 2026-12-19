import { useState } from "react";
import { MarkdownInput } from "@krak-stack/registry/markdown-input/react";

export const Note = () => {
  const [value, setValue] = useState(
    "## Meeting notes\n\nBring the **draft**.",
  );
  return (
    <MarkdownInput
      label="Meeting notes"
      value={value}
      variables={[{ key: "first_name", label: "First name" }]}
      onChange={setValue}
    />
  );
};
