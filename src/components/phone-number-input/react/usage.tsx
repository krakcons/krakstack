import { useState } from "react";
import type { CountryCode } from "libphonenumber-js";
import {
  PhoneNumberInput,
  type PhoneNumberDetails,
} from "@krak-stack/registry/phone-number-input/react";

export const ContactPhone = () => {
  const [draft, setDraft] = useState("");
  const [country, setCountry] = useState<CountryCode>("CA");
  const [phone, setPhone] = useState<PhoneNumberDetails | null>(null);
  return (
    <>
      <PhoneNumberInput
        value={draft}
        country={country}
        onCountryChange={setCountry}
        onValueChange={(text, details) => {
          setDraft(text);
          setPhone(details);
        }}
        countries={["CA", "US", "FR"]}
        withExtension
      />
      <output>{phone?.e164}</output>
    </>
  );
};
