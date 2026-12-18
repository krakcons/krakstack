import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { QRCode } from "./index";

it.effect("encodes ASCII text and its bytes to the same QR matrix", () =>
  Effect.gen(function* () {
    const qr = yield* QRCode;
    const text = "Bonjour, Paris";
    const fromText = yield* qr.encodeText(text);
    const fromBytes = yield* qr.encode(new TextEncoder().encode(text));
    expect(fromText.length).toBe(21);
    expect(fromText).toEqual(fromBytes);
  }).pipe(Effect.provide(QRCode.layer)),
);

it.effect("fails with a typed capacity error for oversized text or bytes", () =>
  Effect.gen(function* () {
    const qr = yield* QRCode;
    const textError = yield* Effect.flip(qr.encodeText("é".repeat(1476) + "x"));
    const bytesError = yield* Effect.flip(qr.encode(new Uint8Array(2954)));
    expect(textError).toMatchObject({
      _tag: "QRCodeCapacityError",
      maxBytes: 2952,
    });
    expect(bytesError).toMatchObject({
      _tag: "QRCodeCapacityError",
      maxBytes: 2953,
    });
  }).pipe(Effect.provide(QRCode.layer)),
);
