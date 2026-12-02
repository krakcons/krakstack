import { useId, useState } from "react";
import { FilePicker } from "@krak-stack/registry/file-picker/react";

export const DocumentPicker = () => {
  const [file, setFile] = useState<File>();
  const id = useId();
  return (
    <FilePicker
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
