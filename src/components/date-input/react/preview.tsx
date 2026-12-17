import { useState } from "react";
import { DateInput } from "./.";
import { datePreviewProps } from "../index.preview";

export const Preview = () => {
  const [value, setValue] = useState("");
  return (
    <div className="mx-auto w-full max-w-sm">
      <DateInput
        value={value}
        onValueChange={setValue}
        {...datePreviewProps()}
      />
    </div>
  );
};
