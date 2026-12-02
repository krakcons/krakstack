import { useState } from "react";
import { CronExpressionEditor } from "@krak-stack/registry/cron-expression-editor/react";

export const ScheduleField = ({ referenceTime }: { referenceTime: Date }) => {
  const [expression, setExpression] = useState("0 9 * * 1-5");
  return (
    <CronExpressionEditor
      value={expression}
      onValueChange={setExpression}
      timeZone="America/Toronto"
      referenceTime={referenceTime}
      name="cron"
    />
  );
};
