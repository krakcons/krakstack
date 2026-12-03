import { describe, expect, it } from "@effect/vitest";
import { getCronPreview } from "./index";

describe("getCronPreview", () => {
  it("moves a nonexistent local time forward by the DST gap", () => {
    const runs = getCronPreview(
      "30 2 * * *",
      "America/Toronto",
      new Date("2026-03-08T00:00:00Z"),
      2,
    );
    expect(runs?.map((date) => date.toISOString())).toEqual([
      "2026-03-08T07:30:00.000Z",
      "2026-03-09T06:30:00.000Z",
    ]);
  });

  it("uses the earlier occurrence of a repeated local time", () => {
    const runs = getCronPreview(
      "30 1 * * *",
      "America/Toronto",
      new Date("2026-11-01T00:00:00Z"),
      2,
    );
    expect(runs?.map((date) => date.toISOString())).toEqual([
      "2026-11-01T05:30:00.000Z",
      "2026-11-02T06:30:00.000Z",
    ]);
  });

  it("uses Effect's day-field rules and rejects unsupported extensions", () => {
    const from = new Date("2026-01-01T00:00:00Z");
    expect(
      getCronPreview("0 9 */2 * MON", "UTC", from, 1)?.[0]?.toISOString(),
    ).toBe("2026-01-05T09:00:00.000Z");
    expect(getCronPreview("0 9 * * MON#2", "UTC", from, 1)).toBeNull();
  });
});
