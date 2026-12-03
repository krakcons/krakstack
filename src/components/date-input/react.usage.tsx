import { useState } from "react";
import { DateInput } from "@krak-stack/registry/date-input/react";

export const PreferredDate = () => {
  const [date, setDate] = useState("");
  return (
    <DateInput
      value={date}
      onValueChange={setDate}
      name="preferredDate"
      min="2026-01-01"
      max="2027-12-31"
    />
  );
};
