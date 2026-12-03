import { describe, expect, it } from "@effect/vitest";
import { sortTableRows, updateSelectedRows } from "./index";
import type { DataTableColumn, DataTableRow } from "./schema";

describe("DataTable model", () => {
  it("sorts numeric cells stably with a secondary key and keeps missing values last in descending order", () => {
    const columns: readonly DataTableColumn[] = [
      { id: "count", headerName: "Count", type: "number" },
      { id: "label", headerName: "Label", type: "text" },
    ];
    const rows: readonly DataTableRow[] = [
      { id: "a", label: "A", cells: { count: 2, label: "Item 10" } },
      { id: "b", label: "B", cells: { count: null } },
      { id: "c", label: "C", cells: { count: 10 } },
      { id: "d", label: "D", cells: { count: 2, label: "Item 2" } },
      { id: "e", label: "E", cells: { count: 2, label: "Item 2" } },
    ];
    const sorted = sortTableRows(
      rows,
      columns,
      [
        { id: "count", direction: "desc" },
        { id: "label", direction: "asc" },
      ],
      "en",
    );
    expect(sorted.map(({ id }) => id)).toEqual(["c", "d", "e", "a", "b"]);
    expect(rows.map(({ id }) => id)).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("updates only the requested selection IDs", () => {
    expect(
      updateSelectedRows(["off-page", "a", "a"], ["a", "b"], true),
    ).toEqual(["off-page", "a", "b"]);
    expect(
      updateSelectedRows(["off-page", "a", "b"], ["a", "b"], false),
    ).toEqual(["off-page"]);
  });
});
