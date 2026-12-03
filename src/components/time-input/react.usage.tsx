import { useState } from "react";
import { TimeInput } from "@krak-stack/registry/time-input/react";

export const PreferredTime = () => {
  const [time, setTime] = useState("");
  return (
    <TimeInput
      value={time}
      onValueChange={setTime}
      name="preferredTime"
      min="09:00"
      max="17:30"
      minuteStep={15}
    />
  );
};
