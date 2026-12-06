import { expect, it } from "@effect/vitest";
import { Redacted } from "effect";
import { qrCodeGeometry } from "./index";

it("encodes plain and redacted values identically", () => {
  const value = "https://example.com";
  const geometry = qrCodeGeometry(value);
  expect(geometry?.path).toBeTruthy();
  expect(qrCodeGeometry(Redacted.make(value))).toEqual(geometry);
});

it("preserves Unicode and handles values outside the encoder's capacity", () => {
  expect(qrCodeGeometry("é")).not.toEqual(qrCodeGeometry("e"));
  expect(qrCodeGeometry("")).toBeUndefined();
  expect(qrCodeGeometry("é".repeat(1500))).toBeUndefined();
  expect(qrCodeGeometry("x".repeat(2953))?.width).toBe(185);
});
