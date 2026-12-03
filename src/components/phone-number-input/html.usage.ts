import { Redacted } from "effect";
import type { Html } from "effect/ui/html";
import {
  PhoneNumberInput,
  type PhoneNumberInputProps,
  type PhoneNumberDetails,
} from "@krak-stack/registry/phone-number-input/html";

type Country = PhoneNumberInputProps["country"];
export const contactPhone = <Msg>(
  h: Html.H<Msg>,
  value: string,
  country: Country,
  change: (
    value: string,
    country: Country,
    details: PhoneNumberDetails | null,
  ) => Msg,
) =>
  PhoneNumberInput(h, {
    props: {
      value,
      country,
      name: "phone",
      countries: ["CA", "US", "FR"],
      withExtension: true,
    },
    onEmit: (event) =>
      change(
        Redacted.value(event.value),
        event.country,
        Redacted.value(event.details),
      ),
  });
