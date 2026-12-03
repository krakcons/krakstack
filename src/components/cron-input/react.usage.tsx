import { useState } from "react";
import { CronInput } from "@krak-stack/registry/cron-input/react";

export const ScheduleField = ({ referenceTime }: { referenceTime: Date }) => {
  const [expression, setExpression] = useState("0 9 * * 1-5");
  return (
    <CronInput
      value={expression}
      onValueChange={setExpression}
      timeZone="America/Toronto"
      referenceTime={referenceTime}
      name="cron"
    />
  );
};
