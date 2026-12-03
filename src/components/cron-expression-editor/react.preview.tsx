import { useState } from "react";
import { CronExpressionEditor } from "./react";
import { getLocale } from "@/paraglide/runtime";
import { Button } from "@/components/ui/button";
import { m } from "@/paraglide/messages";
import { cronExamples, initialCron, previewSchedule } from "./index.preview";

export const Preview = () => {
  const [value, setValue] = useState(initialCron);
  return (
    <div className="grid gap-5">
      <CronExpressionEditor
        value={value}
        onValueChange={setValue}
        {...previewSchedule}
        locale={getLocale()}
      />
      <div className="grid gap-2 border-t pt-3">
        <p className="text-muted-foreground text-xs">
          {m.cron_examples_help()}
        </p>
        <div className="flex flex-wrap gap-2">
          {cronExamples().map((example) => (
            <Button
              key={example.value}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setValue(example.value)}
            >
              {example.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};
