import { useState } from "react";
import { TimePicker } from "./react";
import { Button } from "@/components/ui/button";
import { m } from "@/paraglide/messages";
import { initialTime, timePreviewProps } from "./index.preview";

export const Preview = () => {
  const [value, setValue] = useState(initialTime);
  const [hourCycle, setHourCycle] = useState<12 | 24>(12);
  return (
    <div className="mx-auto grid w-full max-w-sm gap-4">
      <TimePicker
        value={value}
        onValueChange={setValue}
        {...timePreviewProps()}
        hourCycle={hourCycle}
      />
      <Button
        type="button"
        variant="outline"
        aria-pressed={hourCycle === 24}
        onClick={() => setHourCycle((cycle) => (cycle === 12 ? 24 : 12))}
      >
        {m.time_picker_demo_24_hour()}
      </Button>
    </div>
  );
};
