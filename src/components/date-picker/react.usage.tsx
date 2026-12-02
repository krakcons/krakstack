import { useState } from "react";
import { DatePicker } from "@krak-stack/registry/date-picker/react";

export const PreferredDate = () => {
  const [date, setDate] = useState("");
  return (
    <DatePicker
      value={date}
      onValueChange={setDate}
      name="preferredDate"
      min="2026-01-01"
      max="2027-12-31"
    />
  );
};
