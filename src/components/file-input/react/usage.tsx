import { useId, useState } from "react";
import { FileInput } from "@krak-stack/registry/file-input/react";

export const DocumentPicker = () => {
  const [file, setFile] = useState<File>();
  const id = useId();
  return (
    <FileInput
      accept="application/pdf"
      canClear={Boolean(file)}
      {...(file ? { file } : {})}
      id={id}
      name="document"
      onChange={setFile}
      onClear={() => setFile(undefined)}
      title="Document"
    />
  );
};
