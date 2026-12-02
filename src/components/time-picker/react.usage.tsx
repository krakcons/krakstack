import { useState } from "react";
import { TimePicker } from "@krak-stack/registry/time-picker/react";

export const PreferredTime = () => {
  const [time, setTime] = useState("");
  return (
    <TimePicker
      value={time}
      onValueChange={setTime}
      name="preferredTime"
      min="09:00"
      max="17:30"
      minuteStep={15}
    />
  );
};
