import { useState } from "react";
import {
  BulkListInput,
  parseBulkList,
} from "@krak-stack/registry/bulk-list-input/react";

export const Recipients = () => {
  const [text, setText] = useState("");
  const preview = parseBulkList(text, {
    normalize: (value) => value.toLowerCase(),
  });

  return (
    <>
      <BulkListInput label="Recipients" value={text} onValueChange={setText} />
      <output>{preview.items.length} unique recipients</output>
    </>
  );
};
