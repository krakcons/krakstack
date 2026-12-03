import { useState } from "react";
import { Button } from "@/components/ui/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AnimatedNumber } from "./react";
import { increment, initialValue, numberFormat } from "./index.preview";

export const Preview = () => {
  const [value, setValue] = useState(initialValue);
  return (
    <div className="grid justify-items-start gap-4">
      <span className="text-muted-foreground text-sm">
        {m.interactions_example_total()}
      </span>
      <AnimatedNumber
        value={value}
        locale={getLocale()}
        format={numberFormat}
        className="text-4xl font-semibold tabular-nums"
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue((current) => current + increment)}
        >
          {m.interactions_increase()}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue(initialValue)}
        >
          {m.interactions_reset()}
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">
        {m.interactions_motion_help()}
      </p>
    </div>
  );
};
