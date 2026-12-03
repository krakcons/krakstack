import { describe, expect, it } from "@effect/vitest";
import { formatCronDraft } from "./schema";

describe("formatCronDraft", () => {
  it("accepts every typing prefix of supported lists, ranges and intervals", () => {
    for (const expression of [
      "*/15 9-17/2 * * 1,3,5",
      "0 0 1 10 *",
      "0 9 * * 1-5",
    ]) {
      for (let length = 0; length <= expression.length; length++) {
        const prefix = expression.slice(0, length);
        expect(formatCronDraft(prefix), prefix).toBe(prefix);
      }
    }
  });
  it("rejects wrong characters, malformed operators, sixth fields and invalid field values", () => {
    for (const expression of [
      "hello",
      "@daily",
      "0 9 * * MON",
      "61 * * * *",
      "0 24 * * *",
      "0 0 32 * *",
      "0 0 * 13 *",
      "0 0 * * 8",
      "*/0",
      "**",
      "1,,2",
      "*-2",
      "0 0 0 * * *",
    ])
      expect(formatCronDraft(expression), expression).toBeNull();
  });
  it("allows in-place incomplete operators without accepting them as finished fields", () => {
    expect(formatCronDraft("*/ 9 * * *", 2)).toBe("*/ 9 * * *");
    expect(formatCronDraft("*/ 9 * * *")).toBeNull();
    expect(formatCronDraft("5-1 9 * * *", 3)).toBe("5-1 9 * * *");
    expect(formatCronDraft("5-1 9 * * *")).toBeNull();
  });
});
