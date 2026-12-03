import { describe, expect, it } from "@effect/vitest";
import {
  readTablePreferences,
  sortTableRows,
  tablePreferencesKey,
  tableVirtualization,
  updateSelectedRows,
  writeTablePreferences,
} from "./index";
import type { DataTableColumn, DataTableRow } from "./schema";

describe("DataTable model", () => {
  it("round-trips shared preferences and ignores invalid stored data", () => {
    const storage = new Map<string, string>();
    const host = {
      localStorage: {
        get length() {
          return storage.size;
        },
        clear: () => storage.clear(),
        getItem: (key: string) => storage.get(key) ?? null,
        key: (index: number) => [...storage.keys()][index] ?? null,
        removeItem: (key: string) => {
          storage.delete(key);
        },
        setItem: (key: string, value: string) => {
          storage.set(key, value);
        },
      },
    };
    const key = tablePreferencesKey("/projects", ["name", "score"], true);
    const preferences = {
      columnVisibility: { score: false },
      columnSizing: { name: 240 },
      grouping: ["status"],
      view: "gallery",
    } as const;
    expect(readTablePreferences(key, host)).toBeNull();
    writeTablePreferences(key, preferences, host);
    expect(readTablePreferences(key, host)).toEqual(preferences);
    storage.set(key, '{"view":"invalid"}');
    expect(readTablePreferences(key, host)).toBeNull();
  });

  it("uses shared virtualization defaults and bounds the initial row count", () => {
    const config = { height: 120, estimateRowHeight: 40, overscan: 0 };
    expect(tableVirtualization(200, config, true)).toMatchObject({
      itemSize: 40,
      initialCount: 3,
    });
    expect(tableVirtualization(2, config, true)).toMatchObject({
      initialCount: 2,
    });
    expect(tableVirtualization(200, config, false)).toBeUndefined();
    expect(tableVirtualization(99, undefined, true)).toBeUndefined();
    expect(tableVirtualization(100, undefined, true)).toMatchObject({
      itemSize: 64,
    });
  });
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
