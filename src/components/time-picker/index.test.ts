import { expect, it } from "@effect/vitest";
import { getTimePickerColumns, getTimePickerDisplay } from "./index";

it("keeps AM/PM changes and fractional choices within the time bounds", () => {
  const props = {
    value: "09:30:10.100",
    min: "09:30:10.100",
    max: "17:30:10.200",
    precision: "millisecond" as const,
    minuteStep: 15,
  };
  const { status } = getTimePickerDisplay(props);
  const columns = getTimePickerColumns(props, status);
  expect(columns.find(({ key }) => key === "period")?.select(1)).toBe(
    "17:30:10.200",
  );
  expect(columns.find(({ key }) => key === "milliseconds")?.values[0]).toBe(
    100,
  );
});
