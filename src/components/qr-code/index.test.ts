import { describe, expect, it } from "@effect/vitest";
import { Redacted } from "effect";
import { Hex } from "effect/encoding";
import { encodeText, qrCodeGeometry } from "./index";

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

describe("QR code encoding", () => {
  // Reference matrices cross-checked with qrcodegen at the same level and mask.
  it.each([
    {
      value: "Bonjour, été ☀️",
      size: 25,
      digest:
        "81e2f872fdeba4f60fd7a73226a56843a38b05eab386d5d730b0086bf66454c8",
    },
    {
      value: "a".repeat(228) + "é",
      size: 57,
      digest:
        "aed36efdecc180521b0e504a6c7f961f07aaf903f20a0c5e2f508a4108896652",
    },
    {
      value: "x".repeat(231),
      size: 57,
      digest:
        "ea4207bc335e341f76e4422a9a4946d7194c6eaded416d5f59f1fa7df8a1129f",
    },
    {
      value: "x".repeat(2953),
      size: 177,
      digest:
        "26ab6b9a9dce6209c2e2f30e158bc9907bd2131177155e29fad20ec492012f79",
    },
  ])(
    "matches the reference matrix at $size modules",
    async ({ value, size, digest }) => {
      const encoder = new TextEncoder();
      const matrix = encodeText(value);
      expect(matrix?.length).toBe(size);
      const bits = matrix?.map((row) => row.join("")).join("");
      const hash = await crypto.subtle.digest("SHA-256", encoder.encode(bits));
      expect(Hex.encode(new Uint8Array(hash))).toBe(digest);
    },
  );

  it("rejects payloads exactly one byte beyond the limit", () => {
    expect(qrCodeGeometry("x".repeat(2954))).toBeUndefined();
    expect(qrCodeGeometry("é".repeat(1476) + "x")).toBeUndefined();
  });

  it("accepts 2,952 UTF-8 bytes with the encoding indicator", () => {
    expect(qrCodeGeometry("é".repeat(1476))?.width).toBe(185);
  });
});
