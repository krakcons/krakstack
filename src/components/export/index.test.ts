import { expect, it } from "@effect/vitest";
import type { Schema } from "effect";
import { exportFile } from "./index";

const rows: typeof Schema.Json.Type = [
  { name: "A, B", info: { score: 2 } },
  { name: "C", active: false, info: null },
];

it("uses the union of keys for CSV and quotes nested JSON values", () => {
  expect(exportFile(rows, "csv", "report.json")).toEqual({
    filename: "report.csv",
    content: 'name,info,active\n"A, B","{""score"":2}",\nC,,false',
    type: "text/csv;charset=utf-8",
  });
});

it("retains the original structure in JSON exports", () => {
  expect(exportFile({ rows }, "json")).toEqual({
    filename: "export.json",
    content: JSON.stringify({ rows }, null, 2),
    type: "application/json;charset=utf-8",
  });
});

it("exports formula-like headers and strings as text without changing numbers", () => {
  const data = [{ "+Label": " =Review", note: "@review", count: -2 }];
  expect(exportFile(data, "csv").content).toBe(
    "'+Label,note,count\n' =Review,'@review,-2",
  );
  expect(exportFile(data, "json").content).toBe(JSON.stringify(data, null, 2));
});
