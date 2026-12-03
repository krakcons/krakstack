import { useState } from "react";
import {
  SelectWithCustomInput,
  type SelectWithCustomInputValue,
} from "./react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

import { customOptions } from "./index.preview";

export const Preview = () => {
  const [value, setValue] = useState<SelectWithCustomInputValue | null>(null);
  return (
    <div className="mx-auto w-full max-w-sm">
      <SelectWithCustomInput
        label={m.custom_select_demo_label()}
        description={m.custom_select_demo_help()}
        locale={getLocale()}
        options={customOptions()}
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
};
