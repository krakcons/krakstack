import { Schema, Struct } from "effect";
import { phoneNumberInputClasses } from "./classes";
import {
  getCountryCallingCode,
  getCountries,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";

/** ITU-T E.164: up to 15 digits, including the country calling code, excluding extensions. */
export const E164DigitsSchema = Schema.String.check(
  Schema.isPattern(/^\d*$/),
  Schema.isMaxLength(15),
).annotate({ identifier: "E164Digits" });

/** Use the parser’s national-prefix normalization when available, even for incomplete/invalid numbers. */
export const getPhoneNumberDigits = (value: string, country: CountryCode) => {
  if (!value) return "";
  const parsed = parsePhoneNumberFromString(value, {
    defaultCountry: country,
    extract: false,
  });
  if (parsed) return parsed.number.slice(1);
  const digits = value
    .replace(/(?:ext\.?|x|#|;ext=)\s*\d+\s*$/i, "")
    .replace(/\D/g, "");
  return value.trimStart().startsWith("+")
    ? digits
    : `${getCountryCallingCode(country)}${digits}`;
};

export const fitsE164DigitLimit = (value: string, country: CountryCode) =>
  Schema.is(E164DigitsSchema)(getPhoneNumberDigits(value, country));

export const PhoneCountrySchema = Schema.Literals(getCountries()).annotate({
  identifier: "PhoneCountry",
});
const PhoneNumberInputClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(phoneNumberInputClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "PhoneNumberInputClassesOverrides" });

export type PhoneNumberInputClassesOverrides =
  typeof PhoneNumberInputClassesOverridesSchema.Type;

export const PhoneNumberInputPropsSchema = Schema.Struct({
  classes: Schema.optional(PhoneNumberInputClassesOverridesSchema),
  value: Schema.String,
  country: PhoneCountrySchema,
  countries: Schema.optional(Schema.Array(PhoneCountrySchema)),
  label: Schema.optional(Schema.String),
  name: Schema.optional(Schema.String),
  id: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  readOnly: Schema.optional(Schema.Boolean),
  required: Schema.optional(Schema.Boolean),
  withExtension: Schema.optional(Schema.Boolean),
  placeholder: Schema.optional(Schema.String),
  autoComplete: Schema.optional(Schema.String),
  className: Schema.optional(Schema.String),
  containerClassName: Schema.optional(Schema.String),
  contentClassName: Schema.optional(Schema.String),
}).annotate({ identifier: "PhoneNumberInputProps" });
export type PhoneNumberSharedProps = typeof PhoneNumberInputPropsSchema.Type;
