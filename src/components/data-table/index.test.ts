import { describe, expect, it } from "@effect/vitest";
import { Component, View } from "effect/ui";
import {
  dataTableBehaviours,
  DataTableMessage,
  dataTableOptions,
  filterTableColumns,
  filterTableRows,
  parseTableFilterDraft,
  projectDataTableRows,
  tableFilterDraft,
  tableGroupKey,
  tableLoadingGroupRows,
  tablePreferences,
  readTablePreferences,
  sortTableRows,
  tableExportValue,
  tablePreferencesKey,
  tableBadgeFilterOptions,
  tableVirtualization,
  updateSelectedRows,
  writeTablePreferences,
} from "./index";
import type { DataTableColumn, DataTableRow } from "./schema";

describe("DataTable model", () => {
  it("defaults to three skeleton rows and accepts an explicit estimate", () => {
    expect(tableLoadingGroupRows([], {})).toHaveLength(3);
    expect(tableLoadingGroupRows([], {}, 20)).toHaveLength(20);
    expect(tableLoadingGroupRows([], {}, 0)).toHaveLength(1);
  });

  it("spreads an explicit estimate across known groups", () => {
    const groupIds = ["Backlog", "In Progress", "Review", "Shipped"];
    expect(tableLoadingGroupRows([{ id: "status", groupIds }], {}, 8)).toEqual(
      groupIds.flatMap((id) => [
        { kind: "group", id, depth: 0, collapsed: false },
        { kind: "row" },
        { kind: "row" },
      ]),
    );
  });

  it("keeps known collapsed groups closed while building loading rows", () => {
    const fields = [
      { id: "status", groupIds: ["Open", "Done", "Archived"] },
      { id: "owner", groupIds: ["Ada", "Grace"] },
    ];
    expect(
      tableLoadingGroupRows(fields, {
        [tableGroupKey("", "status", "Open")]: true,
      }),
    ).toEqual([
      { kind: "group", id: "Open", depth: 0, collapsed: true },
      { kind: "group", id: "Done", depth: 0, collapsed: false },
      { kind: "group", id: "Ada", depth: 1, collapsed: false },
      { kind: "row" },
    ]);
    expect(tableLoadingGroupRows([{ id: "status" }, fields[1]!], {})).toEqual([
      { kind: "group", depth: 0, collapsed: false },
      { kind: "group", depth: 1, collapsed: false },
      { kind: "row" },
      { kind: "row" },
      { kind: "group", depth: 0, collapsed: false },
      { kind: "group", depth: 1, collapsed: false },
      { kind: "row" },
    ]);
  });

  it("uses status labels for discovery and keeps keys for filtering, sorting, and export", () => {
    const column = {
      id: "status",
      headerName: "Status",
      type: "text",
      display: "badge",
      typeOptions: {
        options: [{ value: "active", label: "Ready", variant: "default" }],
      },
    } satisfies DataTableColumn;
    const rows = [
      { id: "1", label: "One", cells: { status: "paused" } },
      { id: "2", label: "Two", cells: { status: "active" } },
      { id: "3", label: "Three", cells: { status: null } },
    ] satisfies DataTableRow[];

    expect(
      tableBadgeFilterOptions(
        rows.map(({ cells }) => cells.status),
        column.typeOptions,
      ),
    ).toEqual([
      { value: "active", label: "Ready" },
      { value: "paused", label: "paused" },
    ]);
    expect(
      filterTableRows(rows, [column], "Ready", "en").map(({ id }) => id),
    ).toEqual(["2"]);
    expect(
      filterTableColumns(
        rows,
        [column],
        [{ id: "status", kind: "values", values: ["active"] }],
      ).map(({ id }) => id),
    ).toEqual(["2"]);
    expect(
      sortTableRows(rows, [column], [{ id: "status", direction: "asc" }]).map(
        ({ id }) => id,
      ),
    ).toEqual(["2", "1", "3"]);
    expect(rows.map((row) => tableExportValue(column, row, "en"))).toEqual([
      "paused",
      "active",
      null,
    ]);
  });

  it("searches, filters, and sorts before paging, and leaves grouped rows together", () => {
    const source = ["b2", "c2", "b1", "b3"];
    const query = {
      globalFilter: "b",
      filters: [{ id: "name", kind: "text", operator: "endsWith", value: "3" }],
      sort: [{ id: "name", direction: "asc" }],
      page: 1,
      pageSize: 1,
    } satisfies Parameters<typeof projectDataTableRows>[1];
    const project = (grouped: boolean) =>
      projectDataTableRows(source, query, {
        pagination: { mode: "client" },
        grouped,
        search: (rows, value) => rows.filter((row) => row.startsWith(value)),
        filter: (rows, [filter]) =>
          filter?.kind === "text"
            ? rows.filter((row) => !row.endsWith(filter.value))
            : rows,
        sort: (rows) => [...rows].sort(),
      });

    expect(project(false)).toMatchObject({
      filtered: ["b2", "b1"],
      ordered: ["b1", "b2"],
      rows: ["b2"],
      totalRows: 2,
      page: 1,
    });
    expect(project(true)).toMatchObject({
      rows: ["b1", "b2"],
      paginationVisible: false,
    });
  });

  it("does not reprocess a server page and uses the server's total", () => {
    const localOperation = () => {
      throw new Error("Server rows should not be processed locally");
    };
    const result = projectDataTableRows(
      ["server row"],
      { page: 6, pageSize: 5, sort: [{ id: "name", direction: "asc" }] },
      {
        pagination: { mode: "server", rowCount: 17 },
        grouped: true,
        search: localOperation,
        filter: localOperation,
        sort: localOperation,
      },
    );
    expect(result).toMatchObject({
      rows: ["server row"],
      totalRows: 17,
      pageCount: 4,
      page: 3,
      paginationVisible: true,
    });
  });

  it("validates shared filter drafts before applying them", () => {
    const draft = tableFilterDraft("score", {
      id: "score",
      kind: "number",
      min: 0,
    });
    expect(draft.primary).toBe("0");
    expect(parseTableFilterDraft("number", draft)).toMatchObject({
      _tag: "Some",
      value: { id: "score", kind: "number", min: 0 },
    });
    expect(
      parseTableFilterDraft("number", { ...draft, secondary: "-1" })._tag,
    ).toBe("None");
    expect(
      parseTableFilterDraft("number", { ...draft, secondary: "invalid" })._tag,
    ).toBe("None");
  });

  it("keeps initially hidden columns visible after resetting and reloading preferences", () => {
    const component = Component.define(dataTableOptions).make({
      ...dataTableBehaviours,
      view: () => View.text(""),
    });
    const props = {
      label: "Projects",
      columnDefs: [],
      rowData: [],
      initialState: { columnVisibility: { name: false } },
    };
    const initial = component.init(props).model;
    const loaded = component.update(
      initial,
      DataTableMessage.PreferencesLoaded({ preferences: null }),
      props,
    ).model;
    const reset = component.update(loaded, DataTableMessage.ViewReset(), props);
    const reloaded = component.update(
      initial,
      DataTableMessage.PreferencesLoaded({
        preferences: tablePreferences(reset.model),
      }),
      props,
    );
    expect(reloaded.model.columnVisibility.name).toBe(true);
  });

  it("keeps selection in the model only when it is uncontrolled", () => {
    const component = Component.define(dataTableOptions).make({
      ...dataTableBehaviours,
      view: () => View.text(""),
    });
    const props = {
      label: "Projects",
      columnDefs: [],
      rowData: [
        { id: "a", label: "A", cells: {} },
        { id: "b", label: "B", cells: {}, selectable: false },
      ],
      selection: {},
    };
    const message = DataTableMessage.SelectionRequested({
      rowIds: ["a", "b"],
      checked: true,
    });
    const selected = component.update(
      component.init(props).model,
      message,
      props,
    );
    expect(selected.model.selectedRowIds).toEqual(["a"]);
    expect(selected.events).toEqual([
      { _tag: "SelectionChanged", selectedRowIds: ["a"] },
    ]);

    const controlled = { ...props, selection: { selectedRowIds: [] } };
    const requested = component.update(
      component.init(controlled).model,
      message,
      controlled,
    );
    expect(requested.model.selectedRowIds).toEqual([]);
    expect(requested.events).toEqual(selected.events);
  });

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
