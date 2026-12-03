import { useState } from "react";
import { TimezoneSelect } from "./react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

import { initialZone } from "./index.preview";

export const Preview = () => {
  const [value, setValue] = useState<string | null>(initialZone);
  return (
    <div className="grid min-w-0 gap-4">
      <TimezoneSelect
        label={m.new_components_timezone()}
        locale={getLocale()}
        value={value}
        onValueChange={setValue}
      />
      <p className="text-muted-foreground text-sm">
        {m.new_components_timezone_help()}
      </p>
    </div>
  );
};
