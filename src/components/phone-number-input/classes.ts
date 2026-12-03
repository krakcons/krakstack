import type { PhoneNumberInputClassesOverrides } from "./schema";

export const phoneNumberInputClasses = {
  root: "grid gap-2",
  label: "text-sm font-medium",
  countryPopup: "w-72! max-w-[calc(100vw-2rem)]!",
  numberInput: "min-w-0 flex-1",
  extension: "grid max-w-32 gap-1.5",
  hint: "text-muted-foreground text-xs",
} as const;

export const resolvePhoneNumberInputClasses = (
  overrides?: PhoneNumberInputClassesOverrides,
) => ({
  ...phoneNumberInputClasses,
  ...overrides,
});
