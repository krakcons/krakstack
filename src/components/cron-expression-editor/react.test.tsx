// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { CronExpressionEditor, getCronPreview } from "./react";

afterEach(cleanup);
const reference = new Date("2026-03-07T15:00:00Z");

describe("cron editor", () => {
  it("uses a typed expression input and rejects out-of-range values", () => {
    const change = vi.fn();
    render(
      <CronExpressionEditor
        value="0 9 * * 1-5"
        onValueChange={change}
        timeZone="UTC"
        referenceTime={reference}
        locale="en"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Cron expression" });
    fireEvent.change(input, { target: { value: "61 9 * * 1-5" } });
    expect(change).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "*/15   9 * * 1-5" } });
    expect(change).toHaveBeenLastCalledWith("*/15 9 * * 1-5");
  });
  it("preserves local execution time across spring DST", () => {
    expect(
      getCronPreview("0 9 * * *", "America/Toronto", reference, 2)?.map(
        (date) => date.toISOString(),
      ),
    ).toEqual(["2026-03-08T13:00:00.000Z", "2026-03-09T13:00:00.000Z"]);
  });
  it("uses the offset at each run across fall DST", () => {
    expect(
      getCronPreview(
        "0 9 * * *",
        "America/Toronto",
        new Date("2026-10-31T00:00:00Z"),
        2,
      )?.map((date) => date.toISOString()),
    ).toEqual(["2026-10-31T13:00:00.000Z", "2026-11-01T14:00:00.000Z"]);
  });
  it("rejects invalid fields, six-field cron, invalid zones and dates", () => {
    for (const expression of ["", "61 * * * *", "0 0 0 * * *", "0 9 31 2 *"])
      expect(getCronPreview(expression, "UTC", reference)).toBeNull();
    expect(getCronPreview("0 9 * * *", "Invalid/Zone", reference)).toBeNull();
    expect(getCronPreview("0 9 * * *", "UTC", new Date("invalid"))).toBeNull();
  });
  it("does not include demo presets or silently rewrite a host expression", () => {
    const change = vi.fn();
    render(
      <CronExpressionEditor
        value="0,30 9 * * MON"
        onValueChange={change}
        timeZone="UTC"
        referenceTime={reference}
        locale="en"
      />,
    );
    expect(change).not.toHaveBeenCalled();
    for (const name of ["Every hour", "Daily at 09:00", "Weekdays at 09:00"])
      expect(screen.queryByRole("button", { name })).toBeNull();
  });
});
