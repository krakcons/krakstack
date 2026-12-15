import { useState } from "react";
import { TimezoneInput } from "@krak-stack/registry/timezone-input/react";

export const PreferredTimeZone = () => {
  const [zone, setZone] = useState<string | null>("Europe/Paris");
  return (
    <TimezoneInput
      continent="all"
      value={zone}
      onValueChange={setZone}
      name="timeZone"
    />
  );
};
