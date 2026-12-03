import { expect, it } from "@effect/vitest";
import { getTimeInputColumns } from "./index";
import { getTimeInputState } from "./schema";

it.each(["09:30", "21:30"])("starts the hour list at 12 for %s", (value) => {
  const props = { value };
  const status = getTimeInputState(props);
  const hours = getTimeInputColumns(props, status).find(
    ({ key }) => key === "hours",
  );
  expect(hours?.values.map(hours.format)).toEqual([
    "12",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "11",
  ]);
});

it("keeps AM/PM changes and fractional choices within the time bounds", () => {
  const props = {
    value: "09:30:10.100",
    min: "09:30:10.100",
    max: "17:30:10.200",
    precision: "millisecond" as const,
    minuteStep: 15,
  };
  const status = getTimeInputState(props);
  const columns = getTimeInputColumns(props, status);
  expect(columns.find(({ key }) => key === "period")?.select(1)).toBe(
    "17:30:10.200",
  );
  expect(columns.find(({ key }) => key === "milliseconds")?.values[0]).toBe(
    100,
  );
});
