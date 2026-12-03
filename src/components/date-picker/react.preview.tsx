import { useState } from "react";
import { DatePicker } from "./react";
import { datePreviewProps, initialDate } from "./index.preview";

export const Preview = () => {
  const [value, setValue] = useState(initialDate);
  return (
    <div className="mx-auto w-full max-w-sm">
      <DatePicker
        value={value}
        onValueChange={setValue}
        {...datePreviewProps()}
      />
    </div>
  );
};
