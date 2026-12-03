import { useState } from "react";
import type { CountryCode } from "libphonenumber-js";
import { PhoneNumberInput } from "./react";
import { getLocale } from "@/paraglide/runtime";

import { initialPhone } from "./index.preview";

export const Preview = () => {
  const [value, setValue] = useState<string>(initialPhone.value);
  const [country, setCountry] = useState<CountryCode>(initialPhone.country);
  return (
    <PhoneNumberInput
      value={value}
      onValueChange={setValue}
      country={country}
      onCountryChange={setCountry}
      locale={getLocale()}
    />
  );
};
