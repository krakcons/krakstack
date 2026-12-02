// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { useState } from "react";
import { PhoneNumberInput, normalizePhoneNumber } from "./react";
import { fitsE164DigitLimit, getPhoneNumberDigits } from "./schema";

afterEach(cleanup);
const PhoneHarness = ({ initial = "" }: { initial?: string }) => {
  const [value, setValue] = useState(initial);
  const [country, setCountry] = useState<"CA" | "FR">("CA");
  return (
    <PhoneNumberInput
      value={value}
      country={country}
      countries={["CA", "FR"]}
      locale="en"
      onCountryChange={(next) => {
        if (next === "CA" || next === "FR") setCountry(next);
      }}
      onValueChange={setValue}
    />
  );
};
describe("phone input", () => {
  it("accepts the fifteenth digit without accepting a sixteenth", () => {
    render(<PhoneHarness initial="+1 2345678901234" />);
    const input = screen.getByLabelText<HTMLInputElement>("Phone number");
    fireEvent.change(input, { target: { value: "23456789012345" } });
    expect(input.value.replace(/\D/g, "")).toBe("23456789012345");
    fireEvent.change(input, { target: { value: "234567890123456" } });
    expect(input.value.replace(/\D/g, "")).toBe("23456789012345");
  });
  it("counts calling codes of different lengths and excludes extensions", () => {
    for (const prefix of ["+1", "+33", "+358"]) {
      const atLimit = `${prefix}${"2".repeat(16 - prefix.length)}`;
      expect(fitsE164DigitLimit(atLimit, "CA"), atLimit).toBe(true);
      expect(fitsE164DigitLimit(`${atLimit}2`, "CA"), atLimit).toBe(false);
      expect(fitsE164DigitLimit(`${atLimit} ext. 123456`, "CA"), atLimit).toBe(
        true,
      );
    }
    expect(getPhoneNumberDigits("06 12 34 56 78", "FR")).toBe("33612345678");
    expect(getPhoneNumberDigits("+33 06 12 34 56 78", "FR")).toBe(
      "33612345678",
    );
    expect(fitsE164DigitLimit("", "CA")).toBe(true);
  });
  it("rejects national and international edits beyond 15 digits including the calling code", () => {
    render(<PhoneHarness initial="+1 23456789012345" />);
    const input = screen.getByLabelText<HTMLInputElement>("Phone number");
    const before = input.value;
    fireEvent.change(input, { target: { value: "234567890123456" } });
    expect(input.value).toBe(before);
    fireEvent.change(input, { target: { value: "+3323456789012345" } });
    expect(input.value).toBe(before);
  });
  it("formats national digits immediately and removes letters from edits", () => {
    render(<PhoneHarness />);
    const input = screen.getByLabelText("Phone number");
    fireEvent.change(input, { target: { value: "416abc5550123" } });
    expect(input).toHaveProperty("value", "(416) 555-0123");
    expect(screen.getByText("+14165550123")).toBeTruthy();
  });
  it("prevents typed letters and manually typed punctuation", () => {
    render(<PhoneHarness />);
    const input = screen.getByLabelText("Phone number");
    expect(fireEvent.keyDown(input, { key: "a" })).toBe(false);
    expect(fireEvent.keyDown(input, { key: "+" })).toBe(false);
    expect(fireEvent.keyDown(input, { key: "4" })).toBe(true);
  });
  it("keeps calling codes outside the editable number, even after clearing", () => {
    render(<PhoneHarness initial="+14165550123" />);
    const input = screen.getByLabelText("Phone number");
    expect(input).toHaveProperty("value", "(416) 555-0123");
    fireEvent.change(input, { target: { value: "" } });
    expect(input).toHaveProperty("value", "");
    expect(screen.getByRole("combobox").textContent).toContain("+1");
    expect(screen.getByRole("combobox").tagName).toBe("BUTTON");
  });
  it("deletes through formatting instead of getting stuck on parentheses", () => {
    render(<PhoneHarness initial="+1 416" />);
    const input = screen.getByLabelText<HTMLInputElement>("Phone number");
    expect(input.value).toBe("(416)");
    input.setSelectionRange(5, 5);
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(input.value.replace(/\D/g, "")).toBe("41");
  });
  it("keeps extensions in a separate numeric field", () => {
    render(<PhoneHarness initial="+14165550123 ext. 42" />);
    expect(screen.getByLabelText("Phone number")).toHaveProperty(
      "value",
      "(416) 555-0123",
    );
    const extension = screen.getByLabelText("Extension");
    expect(extension).toHaveProperty("value", "42");
    fireEvent.change(extension, { target: { value: "a123" } });
    expect(extension).toHaveProperty("value", "123");
  });
  it("normalizes international and national numbers without extracting from prose", () => {
    expect(normalizePhoneNumber("(416) 555-0123 ext. 42", "CA")).toEqual({
      e164: "+14165550123",
      extension: "42",
      country: "CA",
    });
    expect(normalizePhoneNumber("+33 6 12 34 56 78", "CA")?.e164).toBe(
      "+33612345678",
    );
    expect(normalizePhoneNumber("06 12 34 56 78", "FR")?.e164).toBe(
      "+33612345678",
    );
    expect(normalizePhoneNumber("416", "CA")).toBeNull();
    expect(normalizePhoneNumber("Call me at +1 416 555 0123", "CA")).toBeNull();
  });
  it("respects readOnly and retains the selected country outside the catalog", () => {
    const change = vi.fn();
    render(
      <PhoneNumberInput
        value="4165550123"
        country="CA"
        countries={["FR"]}
        onCountryChange={vi.fn()}
        onValueChange={change}
        readOnly
        locale="en"
      />,
    );
    expect(screen.getByRole("combobox")).toHaveProperty("disabled", true);
    fireEvent.blur(screen.getByLabelText("Phone number"));
    expect(change).not.toHaveBeenCalled();
  });
});
