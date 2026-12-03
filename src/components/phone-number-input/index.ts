import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";
import { fitsE164DigitLimit, type PhoneNumberSharedProps } from "./schema";

export type PhoneNumberDetails = {
  e164: string;
  extension: string | null;
  country: CountryCode | null;
};
export const normalizePhoneNumber = (
  value: string,
  country: CountryCode,
): PhoneNumberDetails | null => {
  const phone = parsePhoneNumberFromString(value, {
    defaultCountry: country,
    extract: false,
  });
  return phone?.isValid() && fitsE164DigitLimit(value, country)
    ? {
        e164: phone.number,
        extension: phone.ext ?? null,
        country: phone.country ?? null,
      }
    : null;
};

export const defaultMessages = {
  en: {
    label: "Phone number",
    country: "Phone country",
    empty: "No matching countries.",
    extension: "Extension",
    status: "Enter a complete number. Validation does not verify ownership.",
  },
  fr: {
    label: "Numéro de téléphone",
    country: "Pays du numéro",
    empty: "Aucun pays correspondant.",
    extension: "Poste",
    status:
      "Saisissez un numéro complet. La validation ne vérifie pas son propriétaire.",
  },
};
export const phoneNumberMessages = (locale: string) =>
  locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en;
export const getPhoneNumberView = (
  {
    value,
    country,
    countries = getCountries(),
  }: Pick<PhoneNumberSharedProps, "value" | "country" | "countries">,
  language: string,
) => {
  const names = new Intl.DisplayNames([language], { type: "region" });
  const options = [...new Set([country, ...countries])].sort((a, b) =>
    (names.of(a) ?? a).localeCompare(names.of(b) ?? b, language),
  );
  const valid = normalizePhoneNumber(value, country);
  const parsed = parsePhoneNumberFromString(value, {
    defaultCountry: country,
    extract: false,
  });
  const callingCode = value.trim().startsWith("+")
    ? (parsed?.countryCallingCode ?? getCountryCallingCode(country))
    : getCountryCallingCode(country);
  const nationalDraft = value.trim().startsWith(`+${callingCode}`)
    ? value
        .trim()
        .slice(callingCode.length + 1)
        .trimStart()
    : value;
  const extension = parsed?.ext ?? "";
  const nationalDigits = (
    extension
      ? nationalDraft.replace(/(?:ext\.?|x|#|;ext=)\s*\d+\s*$/i, "")
      : nationalDraft
  ).replace(/\D/g, "");
  const formatCountry = parsed?.country ?? country;
  const nationalValue = parsed?.isValid()
    ? parsed.formatNational({ formatExtension: (number) => number })
    : new AsYouType(formatCountry).input(nationalDigits);
  const items = options.map((code) => ({
    value: code,
    label: `${names.of(code)} (${code}) +${getCountryCallingCode(code)}`,
  }));
  return {
    options,
    items,
    valid,
    callingCode,
    extension,
    nationalDigits,
    nationalValue,
  };
};
export const changeNational = (
  draft: string,
  callingCode: string,
  extension: string,
  country: CountryCode,
) => {
  const digits = draft.replace(/\D/g, "");
  const value = digits
    ? `+${callingCode} ${digits}${extension ? ` ext. ${extension}` : ""}`
    : "";
  return fitsE164DigitLimit(value, country)
    ? { value, details: normalizePhoneNumber(value, country) }
    : undefined;
};
export const changePhoneDraft = (
  draft: string,
  callingCode: string,
  extension: string,
  country: CountryCode,
  options: readonly CountryCode[],
) => {
  const international = draft.trimStart().startsWith("+");
  const pasted = parsePhoneNumberFromString(draft, {
    defaultCountry: country,
    extract: false,
  });
  if (!international && !pasted?.ext) {
    const next = changeNational(draft, callingCode, extension, country);
    return next && { ...next, country, keepCaret: true };
  }
  const digits = draft.replace(/\D/g, "");
  const value = pasted?.isValid()
    ? `${pasted.number}${pasted.ext ? ` ext. ${pasted.ext}` : ""}`
    : digits
      ? `${international ? "+" : `+${callingCode} `}${digits}`
      : "";
  if (!fitsE164DigitLimit(value, country)) return undefined;
  const details = normalizePhoneNumber(value, country);
  const nextCountry =
    international && details?.country && options.includes(details.country)
      ? details.country
      : country;
  return { value, details, country: nextCountry, keepCaret: false };
};
export const formatPhoneOnBlur = (value: string, country: CountryCode) =>
  parsePhoneNumberFromString(value, {
    defaultCountry: country,
    extract: false,
  })?.formatInternational();
export const phoneDeletion = (
  value: string,
  start: number,
  end: number | null,
  key: string,
) => {
  if ((key !== "Backspace" && key !== "Delete") || start !== end)
    return undefined;
  const direction = key === "Backspace" ? -1 : 1;
  let index = direction === -1 ? start - 1 : start;
  if (index < 0 || index >= value.length || /\d/.test(value[index]!))
    return undefined;
  while (index >= 0 && index < value.length && /\D/.test(value[index]!))
    index += direction;
  if (index < 0 || index >= value.length) return undefined;
  return {
    draft: value.slice(0, index) + value.slice(index + 1),
    digits: value.slice(0, direction === -1 ? index : start).replace(/\D/g, "")
      .length,
  };
};
export const phoneCaretOffset = (value: string, digits: number) => {
  let position = 0;
  while (position < value.length && digits > 0) {
    if (/\d/.test(value[position]!)) digits--;
    position++;
  }
  return position;
};
