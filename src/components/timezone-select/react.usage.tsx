import { useState } from "react";
import { TimezoneSelect } from "@krak-stack/registry/timezone-select/react";

export const PreferredTimeZone = () => {
  const [zone, setZone] = useState<string | null>("Europe/Paris");
  return (
    <TimezoneSelect
      continent="all"
      value={zone}
      onValueChange={setZone}
      name="timeZone"
    />
  );
};
