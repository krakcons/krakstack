import { Redacted } from "effect";
import qrcode from "qrcode-generator";
import type { QRCodeProps } from "./schema";

const quietZone = 4;
const maxBytes = 2953; // Version 40, byte mode, error correction L.

export const qrCodeGeometry = (input: QRCodeProps["value"]) => {
  const value = Redacted.isRedacted(input) ? Redacted.value(input) : input;
  if (!value || value.length > maxBytes) return;
  const bytes = new TextEncoder().encode(value);
  if (bytes.length > maxBytes) return;

  const code = qrcode(0, "L");
  // The encoder's byte mode takes the low eight bits of each character.
  code.addData(String.fromCharCode(...bytes), "Byte");
  code.make();

  const modules = code.getModuleCount();
  const path: string[] = [];
  for (let row = 0; row < modules; row++) {
    for (let column = 0; column < modules; column++) {
      if (code.isDark(row, column)) {
        path.push(`M${column + quietZone},${row + quietZone}h1v1h-1z`);
      }
    }
  }
  return { width: modules + quietZone * 2, path: path.join("") };
};
