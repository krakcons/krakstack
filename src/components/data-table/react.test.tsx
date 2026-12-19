// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import { Schema } from "effect";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, vi } from "vitest";
import { Tag } from "lucide-react";
import { encodeExportDocument } from "@/components/export/index";

import {
  DataTable,
  DataTableListSummary,
  DataTableListCell,
  DataTableReferenceCell,
  downloadCsv,
  buildDataTableRows,
  filterDataTableRows,
  filterDataTableColumnRows,
  getDataTableWidth,
  getDataTableExportValue,
  getDataTableExportColumns,
  getDataTableSortColumns,
  getDataTableSelectableRows,
  normalizeDataTableColumns,
  paginateDataTableRows,
  reorderDataTableRows,
  sortDataTableRows,
  type DataTableCellRendererParams,
  type DataTableColDef,
  type DataTableModel,
  type DataTablePublicState,
} from "./react";
import { MenubarMenu, MenubarTrigger } from "@/components/ui/menubar";
import { Badge } from "@/components/ui/badge";
import type { ColumnFilter } from "@/lib/query";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

type Row = {
  id: string;
  name: string;
  score: number;
};

const columns: DataTableColDef<Row>[] = [
  { field: "name", headerName: "Name" },
  { field: "score", headerName: "Score" },
];

const data: Row[] = [
  { id: "one", name: "Alpha", score: 30 },
  { id: "two", name: "Beta", score: 10 },
  { id: "three", name: "Gamma", score: 20 },
];

it("shows decorative placeholders without rows and keeps real rows during refresh", () => {
  const props = {
    columnDefs: columns,
    features: { virtualization: true, selection: {} },
    getRowId: (row: Row) => row.id,
    locale: "fr-CA",
  } as const;
  const { rerender } = render(
    <DataTable {...props} rowData={[]} status={{ loading: true }} />,
  );
  const table = screen.getByRole("table");
  const skeletons = table.querySelectorAll<HTMLTableRowElement>(
    'tr[data-table-slot="loading"][aria-hidden="true"]',
  );
  expect(skeletons).toHaveLength(3);
  expect([...skeletons].every(({ cells }) => cells.length === 3)).toBe(true);
  expect(within(table).getAllByRole("row")).toHaveLength(1);
  expect(table.getAttribute("aria-busy")).toBe("true");
  expect(screen.getByText("Chargement...").getAttribute("role")).toBe("status");

  const rowData = data.slice(0, 1);
  // Use the nonvirtual layout to check the rendered row in jsdom.
  const ready = { ...props, features: { selection: {} }, rowData };
  rerender(<DataTable {...ready} />);
  const row = screen.getByRole("row", { name: /Alpha/ });
  rerender(<DataTable {...ready} status={{ loading: true }} />);
  expect(screen.getByRole("row", { name: /Alpha/ })).toBe(row);
  expect(screen.getByText("Mise à jour…").getAttribute("role")).toBe("status");
  expect(screen.queryByText("Chargement...")).toBeNull();

  rerender(
    <DataTable
      {...ready}
      rowData={[]}
      status={{ loading: true, error: "Offline" }}
    />,
  );
  expect(screen.getByText("Offline")).toBeTruthy();
  expect(screen.queryByText("Mise à jour…")).toBeNull();
  expect(screen.getByRole("table").hasAttribute("aria-busy")).toBe(false);
});

it("renders an empty-state action only when the dataset is empty", () => {
  const onAdd = vi.fn();
  const status = {
    emptyIcon: null,
    emptyContent: <button onClick={onAdd}>Add project</button>,
  };
  const { rerender } = render(
    <DataTable columnDefs={columns} rowData={[]} status={status} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Add project" }));
  expect(onAdd).toHaveBeenCalledOnce();

  rerender(
    <DataTable
      columnDefs={columns}
      rowData={data}
      initialState={{ globalFilter: "missing project" }}
      status={status}
    />,
  );
  expect(screen.queryByRole("button", { name: "Add project" })).toBeNull();
});

it("renders configured list badge icons and preserves unconfigured labels", () => {
  render(
    <DataTableListSummary
      display="badge"
      emptyLabel="None"
      items={[{ value: "software", label: "Software" }, "Subscription"]}
      badgeOptions={[{ value: "software", icon: <Tag /> }]}
    />,
  );
  expect(screen.getByText("Software").querySelector("svg")).not.toBeNull();
  expect(screen.getByText("Subscription").querySelector("svg")).toBeNull();
});

describe("DataTable selection", () => {
  it("shows the bulk actions menu only while rows are selected", async () => {
    render(
      <DataTable
        columnDefs={columns}
        getRowId={(row) => row.id}
        rowData={data}
        features={{
          selection: {
            bulkActions: {
              items: [{ name: "Archive selected", onClick: vi.fn() }],
            },
          },
        }}
      />,
    );
    const selectAll = await screen.findByRole("checkbox", {
      name: "Select all rows on this page",
    });
    const selectedMenu = () =>
      screen.queryByRole("menuitem", { name: /^Selected/ });

    expect(selectedMenu()).toBeNull();
    fireEvent.click(selectAll);
    expect(selectedMenu()?.textContent).toMatch(/Selected\s*3/);
    fireEvent.click(selectAll);
    expect(selectedMenu()).toBeNull();
  });
});

describe("DataTable virtualization", () => {
  it("virtualizes from 100 displayed rows unless explicitly disabled", async () => {
    const rows = Array.from({ length: 100 }, (_, index) => ({
      id: String(index),
      name: `Record ${index}`,
      score: index,
    }));
    const props = { columnDefs: columns, getRowId: (row: Row) => row.id };
    const { container, rerender } = render(
      <DataTable {...props} rowData={rows.slice(1)} />,
    );
    await screen.findByText("Record 99");
    expect(container.querySelector("[data-table-virtual-viewport]")).toBeNull();
    rerender(<DataTable {...props} rowData={rows} />);
    await waitFor(() =>
      expect(
        container.querySelector("[data-table-virtual-viewport]"),
      ).not.toBeNull(),
    );
    rerender(
      <DataTable
        {...props}
        rowData={rows}
        features={{ virtualization: false }}
      />,
    );
    await screen.findByText("Record 99");
    expect(container.querySelector("[data-table-virtual-viewport]")).toBeNull();
  });

  it("windows rows as the viewport scrolls without limiting select-all", async () => {
    // jsdom has no layout; supply the dimensions read by the real virtualizer.
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(
      function (this: HTMLElement) {
        if (this.hasAttribute("data-table-virtual-viewport")) return 256;
        return this.tagName === "TR" ? 64 : 0;
      },
    );
    const rows = Array.from({ length: 200 }, (_, index) => ({
      id: String(index),
      name: `Record ${index}`,
      score: index,
    }));
    const onSelectionChange = vi.fn();
    const { container } = render(
      <DataTable
        columnDefs={columns}
        features={{
          pagination: false,
          selection: { onSelectionChange },
          virtualization: { height: 256, overscan: 2 },
        }}
        getRowId={(row) => row.id}
        rowData={rows}
      />,
    );
    await screen.findByText("Record 0");
    expect(container.querySelectorAll("[data-table-row]").length).toBeLessThan(
      20,
    );
    expect(screen.queryByText("Record 100")).toBeNull();

    const viewport = container.querySelector("[data-table-virtual-viewport]")!;
    fireEvent.scroll(viewport, { target: { scrollTop: 6400 } });
    const row = await screen.findByText("Record 100");
    expect(row.closest("tr")?.getAttribute("aria-rowindex")).toBe("102");
    expect(screen.queryByText("Record 0")).toBeNull();

    fireEvent.click(
      screen.getByRole("checkbox", { name: "Select all rows on this page" }),
    );
    expect(onSelectionChange).toHaveBeenLastCalledWith(rows);
    expect(screen.getByText("200 of 200")).toBeTruthy();

    fireEvent.change(screen.getByPlaceholderText("Filter results..."), {
      target: { value: "Record 19" },
    });
    await waitFor(() => expect(viewport.scrollTop).toBe(0));
    // Unlike browsers, jsdom does not emit scroll events for scrollTop writes.
    fireEvent.scroll(viewport);
    await screen.findByText("Record 19");
    expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("12");
    expect(screen.getByText("11 results")).toBeTruthy();
  });
});

describe("DataTable gallery", () => {
  it("uses the initial gallery view and preserves a saved table preference", async () => {
    const table = (
      <DataTable
        columnDefs={columns}
        rowData={data}
        initialState={{ view: "gallery" }}
        features={{ gallery: { name: "name" }, pagination: false }}
      />
    );
    const { unmount } = render(table);
    await screen.findByText("Alpha");
    expect(screen.queryByRole("table")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(
      await screen.findByRole("menuitemradio", { name: "Table" }),
    );
    await screen.findByRole("table");
    await waitFor(() =>
      expect(
        localStorage.getItem("data-table:/:name,score:gallery:ui"),
      ).toContain('"view":"table"'),
    );
    unmount();
    render(table);
    await screen.findByRole("table");
  });

  it("ignores the initial gallery view when the feature is disabled", async () => {
    render(
      <DataTable
        columnDefs={columns}
        rowData={data}
        initialState={{ view: "gallery" }}
      />,
    );
    await screen.findByRole("table");
  });

  it("renders multiple tags without nesting custom badges or hiding configured fields", async () => {
    render(
      <DataTable
        columnDefs={[
          ...columns,
          {
            colId: "status",
            headerName: "Status",
            valueGetter: () => "Available",
            cellRenderer: () => <Badge>Available</Badge>,
          },
          { colId: "empty", headerName: "Empty", valueGetter: () => null },
        ]}
        rowData={data.slice(0, 1)}
        initialState={{
          view: "gallery",
          columnVisibility: { name: false, score: false },
        }}
        features={{
          gallery: {
            name: "name",
            tags: ["status", "score", "score", "empty", "missing"],
          },
        }}
      />,
    );
    await screen.findByText("Alpha");
    expect(screen.getAllByText("30")).toHaveLength(1);
    const status = screen.getByText("Available");
    expect(status.parentElement?.closest('[data-slot="badge"]')).toBeNull();
    expect(screen.queryByText("Empty")).toBeNull();
  });

  it("keeps legacy tags and interactive custom renderers working", async () => {
    const onAction = vi.fn();
    const onRowClicked = vi.fn();
    render(
      <DataTable
        columnDefs={[
          ...columns,
          {
            colId: "action",
            headerName: "Action",
            cellRenderer: () => (
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  onAction();
                }}
              >
                Join
              </button>
            ),
          },
        ]}
        rowData={data.slice(0, 1)}
        initialState={{ view: "gallery" }}
        features={{ gallery: { name: "name", tag: "action" } }}
        onRowClicked={onRowClicked}
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Join" }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(onRowClicked).not.toHaveBeenCalled();
  });

  it("omits unavailable images and recovers when a failed image source changes", async () => {
    const table = (src?: string) => (
      <DataTable
        columnDefs={columns}
        rowData={data.slice(0, 1)}
        initialState={{ view: "gallery" }}
        features={{
          gallery: {
            name: "name",
            image: { getSrc: () => src, getAlt: (row) => row.name },
          },
        }}
      />
    );
    const { rerender } = render(table());
    await screen.findByText("Alpha");
    expect(screen.queryByRole("img")).toBeNull();
    rerender(table("/first.png"));
    fireEvent.error(await screen.findByRole("img", { name: "Alpha" }));
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Alpha")).toBeTruthy();
    rerender(table("/second.png"));
    expect(
      (await screen.findByRole("img", { name: "Alpha" })).getAttribute("src"),
    ).toBe("/second.png");
  });
});

describe("table presentation hooks", () => {
  it("styles portalled sorting menus without changing sorting or leaking to another table", async () => {
    const onStateChange = vi.fn();
    const view = render(
      <>
        <DataTable
          className="custom-table"
          classNames={{
            table: { cell: "custom-cell" },
            menu: {
              content: "custom-menu",
              subContent: "custom-submenu",
              item: "custom-item",
            },
          }}
          rowData={data}
          columnDefs={columns}
          onStateChange={onStateChange}
        />
        <DataTable rowData={data} columnDefs={columns} />
      </>,
    );
    await waitFor(() => expect(screen.getAllByRole("table")).toHaveLength(2));
    const root = view.container.querySelector<HTMLElement>(".custom-table");
    if (!root) throw new Error("Missing custom table");
    expect(root.querySelectorAll(".custom-cell").length).toBeGreaterThan(0);
    const otherTable = screen
      .getAllByRole("table")
      .find((table) => !root.contains(table))!;
    expect(otherTable.querySelector(".custom-cell")).toBeNull();
    fireEvent.click(within(root).getByRole("button", { name: "View" }));
    const name = await screen.findByRole("menuitem", {
      name: "Name",
    });
    const menu = name.closest(".custom-menu");
    expect(menu).not.toBeNull();
    expect(root.contains(menu)).toBe(false);
    fireEvent.click(name);
    const ascending = await screen.findByRole("menuitem", {
      name: "Ascending",
    });
    expect(ascending.classList.contains("custom-item")).toBe(true);
    expect(ascending.closest(".custom-submenu")).not.toBeNull();
    fireEvent.click(ascending);
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ sort: [{ id: "name", direction: "asc" }] }),
    );
  });

  it("forwards page-size popup styling while preserving pagination callbacks", async () => {
    const onStateChange = vi.fn();
    render(
      <DataTable
        initialState={{ pageSize: 10 }}
        rowData={data}
        columnDefs={columns}
        onStateChange={onStateChange}
        features={{ pagination: { mode: "client" } }}
        classNames={{ popup: { select: "custom-page-size" } }}
      />,
    );
    fireEvent.click(await screen.findByRole("combobox", { name: "Page size" }));
    expect(
      screen.getAllByRole("option").map((item) => item.textContent),
    ).toEqual(["20", "50", "100"]);
    const option = await screen.findByRole("option", {
      name: "20",
    });
    expect(option.getAttribute("aria-selected")).toBe("false");
    expect(option.closest(".custom-page-size")).not.toBeNull();
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.click(option, { detail: 1 });
    await waitFor(() =>
      expect(onStateChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 0, pageSize: 20 }),
      ),
    );
  });
});

const HookCell = ({ value }: DataTableCellRendererParams<Row>) => {
  const [initialValue] = useState(value);
  return String(initialValue);
};

const state: DataTablePublicState = {
  page: 0,
  pageSize: 2,
};

describe("structured cell values", () => {
  it("searches and sorts record contents without default object stringification", () => {
    const structuredColumns = normalizeDataTableColumns<{
      details: { label: string };
    }>([{ field: "details", headerName: "Details" }]);
    const rows = buildDataTableRows(
      [{ details: { label: "Zulu" } }, { details: { label: "Alpha" } }],
      structuredColumns,
    );
    expect(filterDataTableRows(rows, structuredColumns, "alpha")).toEqual([
      rows[1],
    ]);
    expect(
      filterDataTableRows(rows, structuredColumns, "[object Object]"),
    ).toEqual([]);
    expect(
      sortDataTableRows(rows, structuredColumns, [
        { id: "details", direction: "asc" },
      ]),
    ).toEqual([rows[1], rows[0]]);
  });

  it("handles circular records without throwing during search", () => {
    type Details = { label: string; self?: Details };
    const details: Details = { label: "Circular record" };
    details.self = details;
    const structuredColumns = normalizeDataTableColumns<{ details: Details }>([
      { field: "details", headerName: "Details" },
    ]);
    const rows = buildDataTableRows([{ details }], structuredColumns);
    expect(
      filterDataTableRows(rows, structuredColumns, "Circular record"),
    ).toEqual(rows);
  });
});

describe("logical column fields", () => {
  type Person = { name: string | null; email: string; score: number };
  const people: Person[] = [
    { name: "Alex", email: "z@example.com", score: 10 },
    { name: "Blair", email: "a@example.com", score: 2 },
    { name: null, email: "invite@example.com", score: 20 },
  ];
  const personColumns: DataTableColDef<Person>[] = [
    {
      colId: "learner",
      headerName: "Learner",
      type: "reference",
      valueGetter: ({ data }) => data.name,
      typeOptions: {
        getItem: (row) => ({
          label: row.name || row.email,
          description: row.email,
        }),
      },
      fields: [
        {
          id: "name",
          headerName: "Name",
          valueGetter: ({ data }) => data.name ?? "",
        },
        {
          id: "email",
          headerName: "Email",
          valueGetter: ({ data }) => data.email,
        },
        {
          id: "score",
          headerName: "Score",
          type: "number",
          valueGetter: ({ data }) => data.score,
          export: false,
        },
      ],
    },
  ];

  it("keeps one display column while sharing named values across search, sort, and export", () => {
    const normalized = normalizeDataTableColumns(personColumns);
    const rows = buildDataTableRows(people, normalized);
    expect(normalized.map((column) => column.id)).toEqual(["learner"]);
    expect(rows[0]?.values.get("learner")).toBe("Alex");
    expect(
      filterDataTableRows(rows, normalized, "z@example.com").map(
        (row) => row.data,
      ),
    ).toEqual([people[0]]);
    expect(
      sortDataTableRows(rows, normalized, [
        { id: "learner.name", direction: "asc" },
      ]).map((row) => row.data.name),
    ).toEqual([null, "Alex", "Blair"]);
    expect(
      sortDataTableRows(rows, normalized, [
        { id: "learner.email", direction: "asc" },
      ]).map((row) => row.data.email),
    ).toEqual(["a@example.com", "invite@example.com", "z@example.com"]);
    expect(
      sortDataTableRows(rows, normalized, [
        { id: "learner.score", direction: "asc" },
      ]).map((row) => row.data.score),
    ).toEqual([2, 10, 20]);
    const exported = getDataTableExportColumns(normalized);
    expect(exported.map((column) => column.id)).toEqual([
      "learner.name",
      "learner.email",
    ]);
    expect(
      exported.map((column) => getDataTableExportValue(rows[2]!, column)),
    ).toEqual(["", "invite@example.com"]);
    expect(getDataTableExportColumns([])).toEqual([]);
  });

  it("respects field and parent sorting/search switches and custom comparators", () => {
    const normalized = normalizeDataTableColumns<Person>([
      {
        colId: "person",
        headerName: "Person",
        valueGetter: () => "display",
        fields: [
          {
            id: "name",
            headerName: "Name",
            valueGetter: ({ data }) => data.name,
            sortable: false,
            searchable: false,
          },
          {
            id: "email",
            headerName: "Email",
            valueGetter: ({ data }) => data.email,
            comparator: (_left, _right, left, right) =>
              left.score - right.score,
          },
        ],
      },
    ]);
    const rows = buildDataTableRows(people, normalized);
    expect(
      getDataTableSortColumns(normalized).map((column) => column.id),
    ).toEqual(["person.email"]);
    expect(filterDataTableRows(rows, normalized, "Alex")).toEqual([]);
    expect(
      sortDataTableRows(rows, normalized, [
        { id: "person.email", direction: "asc" },
      ]).map((row) => row.data.score),
    ).toEqual([2, 10, 20]);
    const disabled = normalizeDataTableColumns(
      personColumns.map((column) => ({
        ...column,
        sortable: false,
        searchable: false,
      })),
    );
    expect(getDataTableSortColumns(disabled)).toEqual([]);
    expect(
      filterDataTableRows(
        buildDataTableRows(people, disabled),
        disabled,
        "example.com",
      ),
    ).toEqual([]);
  });

  it("rejects ambiguous logical IDs instead of overwriting model values", () => {
    expect(() =>
      normalizeDataTableColumns([
        ...personColumns,
        { colId: "learner.email", headerName: "Collision" },
      ]),
    ).toThrow("field IDs must be nonempty and unique");
    expect(() =>
      normalizeDataTableColumns<Person>([
        {
          colId: "learner",
          headerName: "Learner",
          fields: [
            {
              id: "email",
              headerName: "Email",
              valueGetter: ({ data }) => data.email,
            },
            {
              id: "email",
              headerName: "Duplicate",
              valueGetter: ({ data }) => data.email,
            },
          ],
        },
      ]),
    ).toThrow("field IDs must be nonempty and unique");
  });

  it.each(["header", "toolbar"] as const)(
    "sorts by an individual field from the %s menu",
    async (menu) => {
      const onStateChange = vi.fn();
      render(
        <DataTable
          columnDefs={personColumns}
          rowData={people}
          onStateChange={onStateChange}
        />,
      );
      if (menu === "header") {
        fireEvent.click(screen.getByRole("button", { name: "Learner" }));
        fireEvent.click(await screen.findByRole("menuitem", { name: "Email" }));
      } else {
        fireEvent.click(screen.getByRole("button", { name: "View" }));
        fireEvent.click(
          await screen.findByRole("menuitem", { name: "Learner / Email" }),
        );
      }
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Ascending" }),
      );
      expect(onStateChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          page: 0,
          sort: [{ id: "learner.email", direction: "asc" }],
        }),
      );
      const table = screen.getByRole("table");
      const rows = within(table).getAllByRole("row").slice(1);
      expect(within(rows[0]!).getByText("Blair")).toBeTruthy();
      expect(within(rows[1]!).getAllByText("invite@example.com")).toHaveLength(
        2,
      );
      expect(within(rows[2]!).getByText("Alex")).toBeTruthy();
      if (menu === "header") {
        fireEvent.click(screen.getByRole("button", { name: "Learner" }));
        fireEvent.click(
          await screen.findByRole("menuitem", { name: "Clear sorting" }),
        );
        expect(onStateChange).toHaveBeenLastCalledWith(
          expect.objectContaining({ sort: [] }),
        );
      }
    },
  );

  it.each(["CSV", "JSON"] as const)(
    "expands visible fields in built-in %s exports across filtered pages",
    async (format) => {
      const createObjectURL = vi.fn((_blob: Blob) => "blob:export");
      vi.stubGlobal(
        "URL",
        class extends URL {
          static override createObjectURL = createObjectURL;
          static override revokeObjectURL = vi.fn();
        },
      );
      vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
        () => {},
      );
      render(
        <DataTable
          columnDefs={[
            ...personColumns,
            { field: "score", headerName: "Private score" },
          ]}
          rowData={[
            ...people,
            { name: "Excluded", email: "other@elsewhere.com", score: 0 },
            { name: "Over limit", email: "high@example.com", score: 100 },
          ]}
          initialState={{
            pageSize: 1,
            globalFilter: "example.com",
            filters: [{ id: "learner.score", kind: "number", max: 20 }],
            sort: [{ id: "learner.email", direction: "asc" }],
            columnVisibility: { score: false },
          }}
          features={{ export: { baseName: "learners" } }}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Export" }));
      fireEvent.click(await screen.findByRole("menuitem", { name: format }));
      const blob = createObjectURL.mock.calls[0]![0];
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(Schema.decodeUnknownSync(Schema.String)(reader.result));
        reader.onerror = reject;
        reader.readAsText(blob);
      });
      expect(content).toBe(
        format === "CSV"
          ? "Name,Email\nBlair,a@example.com\n,invite@example.com\nAlex,z@example.com"
          : JSON.stringify(
              [
                { "learner.name": "Blair", "learner.email": "a@example.com" },
                { "learner.name": "", "learner.email": "invite@example.com" },
                { "learner.name": "Alex", "learner.email": "z@example.com" },
              ],
              null,
              2,
            ),
      );
    },
  );
});

describe("typed column filters", () => {
  type FilterRow = {
    name: string;
    score: number | null;
    active: boolean | null;
    createdAt: string;
    tags: { value: string; label: string }[];
  };
  const filterColumns: DataTableColDef<FilterRow>[] = [
    { field: "name", headerName: "Name" },
    { field: "score", headerName: "Score", type: "number" },
    { field: "active", headerName: "Active", type: "boolean" },
    { field: "createdAt", headerName: "Created", type: "dateTime" },
    {
      field: "tags",
      headerName: "Tags",
      type: "list",
      typeOptions: { getItems: (row) => row.tags, emptyLabel: "No tags" },
    },
  ];
  const filterRows: FilterRow[] = [
    {
      name: "Alpha",
      score: 0,
      active: false,
      createdAt: "2026-01-01T00:00:00Z",
      tags: [{ value: "red", label: "Red" }],
    },
    {
      name: "Beta",
      score: 10,
      active: true,
      createdAt: "2026-01-31T23:59:59Z",
      tags: [{ value: "blue", label: "Blue" }],
    },
    {
      name: "Gamma",
      score: 20,
      active: false,
      createdAt: "2026-02-01T00:00:00Z",
      tags: [{ value: "green", label: "Green" }],
    },
    {
      name: "Missing",
      score: null,
      active: null,
      createdAt: "invalid",
      tags: [],
    },
  ];
  const filter = (filters: readonly ColumnFilter[]) => {
    const normalized = normalizeDataTableColumns(filterColumns);
    return filterDataTableColumnRows(
      buildDataTableRows(filterRows, normalized),
      normalized,
      filters,
    ).map((row) => row.data.name);
  };

  it("combines inclusive ranges, false, text, and selectable values with AND", () => {
    expect(filter([{ id: "score", kind: "number", min: 0, max: 10 }])).toEqual([
      "Alpha",
      "Beta",
    ]);
    expect(filter([{ id: "active", kind: "boolean", value: false }])).toEqual([
      "Alpha",
      "Gamma",
    ]);
    expect(
      filter([
        { id: "createdAt", kind: "date", from: "2026-01-01", to: "2026-01-31" },
      ]),
    ).toEqual(["Alpha", "Beta"]);
    expect(
      filter([
        { id: "tags", kind: "values", values: ["red", "blue"] },
        { id: "score", kind: "number", min: 0, max: 10 },
        { id: "active", kind: "boolean", value: false },
      ]),
    ).toEqual(["Alpha"]);
    expect(
      filter([
        { id: "name", kind: "text", operator: "equals", value: "ALPHA" },
      ]),
    ).toEqual(["Alpha"]);
    expect(
      filter([
        { id: "name", kind: "text", operator: "startsWith", value: "be" },
      ]),
    ).toEqual(["Beta"]);
    expect(
      filter([{ id: "name", kind: "text", operator: "endsWith", value: "ma" }]),
    ).toEqual(["Gamma"]);
    expect(
      filter([
        { id: "stale", kind: "text", operator: "contains", value: "none" },
      ]),
    ).toEqual(filterRows.map((row) => row.name));
  });

  it("filters logical fields and honors filterable flags and enum options", () => {
    const columns = normalizeDataTableColumns<FilterRow>([
      {
        colId: "person",
        headerName: "Person",
        fields: [
          {
            id: "name",
            headerName: "Name",
            valueGetter: ({ data }) => data.name,
            filterOptions: [{ value: "Alpha", label: "First" }],
          },
          {
            id: "score",
            headerName: "Score",
            type: "number",
            valueGetter: ({ data }) => data.score,
            filterable: false,
          },
        ],
      },
    ]);
    const rows = buildDataTableRows(filterRows, columns);
    expect(
      filterDataTableColumnRows(rows, columns, [
        { id: "person.name", kind: "values", values: ["Alpha"] },
      ]).map((row) => row.data.name),
    ).toEqual(["Alpha"]);
    expect(
      filterDataTableColumnRows(rows, columns, [
        { id: "person.score", kind: "number", min: 100 },
      ]),
    ).toHaveLength(4);
  });

  it("applies text filters, resets pagination, and clears controlled URL filters", async () => {
    const onStateChange = vi.fn();
    const { rerender } = render(
      <DataTable
        columnDefs={filterColumns}
        rowData={filterRows}
        initialState={{ page: 1, pageSize: 2 }}
        onStateChange={onStateChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Name" }));
    fireEvent.change(await screen.findByLabelText("Value"), {
      target: { value: "ALP" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
    const filters: ColumnFilter[] = [
      { id: "name", kind: "text", operator: "contains", value: "ALP" },
    ];
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0, filters }),
    );
    expect(within(screen.getByRole("table")).queryByText("Beta")).toBeNull();
    fireEvent.keyDown(screen.getByLabelText("Value"), { key: "Escape" });
    rerender(
      <DataTable
        columnDefs={filterColumns}
        rowData={filterRows}
        state={{ page: 0, pageSize: 20, filters }}
      />,
    );
    expect(within(screen.getByRole("table")).queryByText("Beta")).toBeNull();
    rerender(
      <DataTable
        columnDefs={filterColumns}
        rowData={filterRows}
        state={{ page: 0, pageSize: 20 }}
      />,
    );
    expect(within(screen.getByRole("table")).getByText("Beta")).toBeTruthy();
  });

  it("validates range drafts without replacing the last valid filter", async () => {
    const onStateChange = vi.fn();
    render(
      <DataTable
        columnDefs={filterColumns}
        rowData={filterRows}
        onStateChange={onStateChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Score" }));
    fireEvent.change(await screen.findByLabelText("Minimum"), {
      target: { value: "20" },
    });
    fireEvent.change(screen.getByLabelText("Maximum"), {
      target: { value: "10" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(onStateChange).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Minimum"), {
      target: { value: "0" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filters: [{ id: "score", kind: "number", min: 0, max: 10 }],
      }),
    );
    expect(within(screen.getByRole("table")).queryByText("Gamma")).toBeNull();
  });

  it("filters by list IDs and boolean false without closing the value picker", async () => {
    render(<DataTable columnDefs={filterColumns} rowData={filterRows} />);
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Tags" }));
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: "Red" }),
    );
    expect(
      screen
        .getByRole("menuitemcheckbox", { name: "Red" })
        .getAttribute("aria-checked"),
    ).toBe("true");
    expect(within(screen.getByRole("table")).queryByText("Beta")).toBeNull();
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Blue" }));
    expect(within(screen.getByRole("table")).getByText("Beta")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("menuitemcheckbox", { name: "Blue" }), {
      key: "Escape",
    });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Active" }));
    fireEvent.click(
      await screen.findByRole("menuitemradio", { name: "False" }),
    );
    expect(within(screen.getByRole("table")).queryByText("Beta")).toBeNull();
    expect(within(screen.getByRole("table")).getByText("Alpha")).toBeTruthy();
  });

  it("shares filters between the header and toolbar without clearing other columns", async () => {
    const onStateChange = vi.fn();
    const scoreFilter: ColumnFilter = { id: "score", kind: "number", max: 10 };
    render(
      <DataTable
        columnDefs={filterColumns}
        rowData={filterRows}
        initialState={{ filters: [scoreFilter] }}
        onStateChange={onStateChange}
      />,
    );
    const header = screen.getByRole("button", { name: "Name" });
    fireEvent.click(header);
    fireEvent.click(
      within(await screen.findByRole("menu")).getByRole("menuitem", {
        name: "Filters",
      }),
    );
    fireEvent.change(await screen.findByLabelText("Value"), {
      target: { value: "ALP" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 0,
        filters: [
          scoreFilter,
          { id: "name", kind: "text", operator: "contains", value: "ALP" },
        ],
      }),
    );
    expect(header.getAttribute("aria-description")).toBe("Filters: 1");
    expect(within(screen.getByRole("table")).queryByText("Beta")).toBeNull();
    fireEvent.click(header);
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Name" }));
    expect(await screen.findByDisplayValue("ALP")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear filter" }));
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ filters: [scoreFilter] }),
    );
    expect(header.getAttribute("aria-description")).toBeNull();
    expect(within(screen.getByRole("table")).getByText("Beta")).toBeTruthy();
  });

  it("filters logical fields from the header and clears only that parent column", async () => {
    const onStateChange = vi.fn();
    const tagsFilter: ColumnFilter = {
      id: "tags",
      kind: "values",
      values: ["red"],
    };
    render(
      <DataTable
        columnDefs={[
          {
            colId: "person",
            headerName: "Person",
            fields: [
              {
                id: "name",
                headerName: "Name",
                valueGetter: ({ data }) => data.name,
              },
              {
                id: "score",
                headerName: "Score",
                type: "number",
                valueGetter: ({ data }) => data.score,
              },
            ],
          },
          filterColumns[4]!,
        ]}
        rowData={filterRows}
        initialState={{ filters: [tagsFilter] }}
        onStateChange={onStateChange}
      />,
    );
    const header = screen.getByRole("button", { name: "Person" });
    fireEvent.click(header);
    fireEvent.click(
      within(await screen.findByRole("menu")).getByRole("menuitem", {
        name: "Filters",
      }),
    );
    const menu = screen.getAllByRole("menu").at(-1)!;
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Name" }));
    fireEvent.change(await screen.findByLabelText("Value"), {
      target: { value: "Alpha" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filters: [
          tagsFilter,
          {
            id: "person.name",
            kind: "text",
            operator: "contains",
            value: "Alpha",
          },
        ],
      }),
    );
    fireEvent.click(header);
    fireEvent.click(header);
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Clear filter" }),
    );
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ filters: [tagsFilter] }),
    );
    expect(header.getAttribute("aria-description")).toBeNull();
  });

  it("keeps header filtering available without sorting or hiding and respects opt-outs", async () => {
    const { rerender } = render(
      <DataTable
        columnDefs={filterColumns}
        rowData={filterRows}
        features={{ sorting: false, columnVisibility: false }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(
      within(await screen.findByRole("menu")).getByRole("menuitem", {
        name: "Filters",
      }),
    ).toBeTruthy();
    rerender(
      <DataTable
        columnDefs={filterColumns}
        rowData={filterRows}
        features={{ sorting: false, columnVisibility: false, filtering: false }}
      />,
    );
    expect(screen.queryByRole("button", { name: "Name" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Filters" })).toBeNull();
  });

  it("uses stable filter values without changing display or export values", () => {
    const columns = normalizeDataTableColumns<FilterRow>([
      {
        colId: "status",
        headerName: "Status",
        valueGetter: ({ data }) => `Label: ${data.name}`,
        filterValueGetter: ({ data }) => data.name,
        filterOptions: [{ value: "Alpha", label: "First" }],
      },
    ]);
    const rows = buildDataTableRows(filterRows, columns);
    expect(
      filterDataTableColumnRows(rows, columns, [
        { id: "status", kind: "values", values: ["Alpha"] },
      ]).map((row) => row.data.name),
    ).toEqual(["Alpha"]);
    expect(getDataTableExportValue(rows[0]!, columns[0]!)).toBe("Label: Alpha");
  });

  it("searches longer option lists without discarding selections", async () => {
    const onStateChange = vi.fn();
    render(
      <DataTable<FilterRow>
        columnDefs={[
          {
            field: "name",
            headerName: "Name",
            filterOptions: [
              { value: "Alpha", label: "First" },
              { value: "Beta", label: "Second" },
              ...Array.from({ length: 8 }, (_, index) => ({
                value: `other-${index}`,
                label: `Other ${index}`,
              })),
            ],
          },
        ]}
        rowData={filterRows}
        onStateChange={onStateChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Name" }));
    const search = await screen.findByLabelText("Filter results...");
    fireEvent.change(search, { target: { value: "First" } });
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "First" }));
    fireEvent.change(search, { target: { value: "Second" } });
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Second" }));
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filters: [{ id: "name", kind: "values", values: ["Alpha", "Beta"] }],
      }),
    );
    expect(within(screen.getByRole("table")).getByText("Alpha")).toBeTruthy();
    expect(within(screen.getByRole("table")).getByText("Beta")).toBeTruthy();
  });

  it("shows application-owned option counts without changing their filter values", async () => {
    const onStateChange = vi.fn();
    render(
      <DataTable<FilterRow>
        columnDefs={[
          {
            field: "name",
            headerName: "Name",
            filterOptions: [{ value: "Alpha", label: "Requests", count: 1 }],
          },
        ]}
        rowData={filterRows}
        onStateChange={onStateChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Name" }));
    const option = await screen.findByRole("menuitemcheckbox", {
      name: /Requests/,
    });
    expect(within(option).getByText("1")).toBeTruthy();
    fireEvent.click(option);
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filters: [{ id: "name", kind: "values", values: ["Alpha"] }],
      }),
    );
  });

  it("leaves server-side filtering to the app", () => {
    render(
      <DataTable
        columnDefs={filterColumns}
        rowData={filterRows}
        state={{
          page: 0,
          pageSize: 20,
          filters: [{ id: "score", kind: "number", min: 100 }],
        }}
        features={{ pagination: { mode: "server", rowCount: 100 } }}
      />,
    );
    expect(within(screen.getByRole("table")).getByText("Alpha")).toBeTruthy();
  });
});

describe("CSV downloads", () => {
  it.each([
    {
      name: "commas, quotes, and line breaks",
      headers: ["Name", "Description"],
      rows: [["Housing, support", 'A "quoted" value\rwith\nline breaks']],
      expected:
        'Name,Description\n"Housing, support","A ""quoted"" value\rwith\nline breaks"',
    },
    {
      name: "numbers, booleans, and empty values",
      headers: ["Count", "Active", "Missing", "Unset", "Empty"],
      rows: [
        [0, false, null, undefined, ""],
        [42, true, null, undefined, ""],
      ],
      expected: "Count,Active,Missing,Unset,Empty\n0,false,,,\n42,true,,,",
    },
    {
      name: "an empty single-column record",
      headers: ["Name"],
      rows: [[null]],
      expected: 'Name\n""',
    },
    {
      name: "headers without data",
      headers: ["Name", "Count"],
      rows: [],
      expected: "Name,Count",
    },
  ])(
    "encodes $name and preserves download metadata",
    async ({ headers, rows, expected }) => {
      const createObjectURL = vi.fn((_blob: Blob) => "blob:export");
      vi.stubGlobal(
        "URL",
        class extends URL {
          static override createObjectURL = createObjectURL;
          static override revokeObjectURL = vi.fn();
        },
      );
      const click = vi
        .spyOn(HTMLAnchorElement.prototype, "click")
        .mockImplementation(() => {});

      downloadCsv(headers, rows, "records.json");

      expect(click).toHaveBeenCalledOnce();
      expect(click.mock.instances[0]).toHaveProperty("download", "records.csv");
      const blob = createObjectURL.mock.calls[0]![0];
      expect(blob.type).toBe("text/csv;charset=utf-8");
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(Schema.decodeUnknownSync(Schema.String)(reader.result));
        reader.onerror = reject;
        reader.readAsText(blob);
      });
      expect(content).toBe(expected);
    },
  );
});

describe("reference columns", () => {
  it("searches and exports labels and secondary text, not image URLs", () => {
    const input = [{ name: "Ada Lovelace", email: "ada@example.test" }];
    const columns = normalizeDataTableColumns<(typeof input)[number]>([
      {
        colId: "user",
        headerName: "User",
        type: "reference",
        typeOptions: {
          getItem: (row) => ({
            label: row.name,
            description: row.email,
            imageSrc: "/private-photo.png",
          }),
        },
      },
    ]);
    const rows = buildDataTableRows(input, columns);
    expect(filterDataTableRows(rows, columns, "ada@example.test")).toHaveLength(
      1,
    );
    expect(filterDataTableRows(rows, columns, "Lovelace")).toHaveLength(1);
    expect(filterDataTableRows(rows, columns, "private-photo")).toHaveLength(0);
    expect(getDataTableExportValue(rows[0], columns[0])).toBe(
      "Ada Lovelace — ada@example.test",
    );
  });

  it("falls back after an image failure and accepts a refreshed profile image", () => {
    const { rerender } = render(
      <DataTableReferenceCell
        item={{
          label: "Ada Lovelace",
          description: "ada@example.test",
          imageSrc: "/old.png",
        }}
      />,
    );
    fireEvent.error(screen.getByRole("img", { name: "Ada Lovelace" }));
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("AL")).toBeTruthy();
    rerender(
      <DataTableReferenceCell
        item={{ label: "Ada Lovelace", imageSrc: "/new.png" }}
      />,
    );
    expect(
      screen.getByRole("img", { name: "Ada Lovelace" }).getAttribute("src"),
    ).toBe("/new.png");
    rerender(<DataTableReferenceCell item={null} emptyLabel="No reference" />);
    expect(screen.getByText("No reference")).toBeTruthy();
  });
});

describe.each(["table", "gallery"] as const)(
  "DataTable empty groups in %s view",
  (view) => {
    const selectView = async () => {
      if (view === "gallery") {
        fireEvent.click(screen.getByRole("button", { name: "View" }));
        fireEvent.click(
          await screen.findByRole("menuitemradio", { name: "Gallery" }),
        );
        await waitFor(() => expect(screen.queryByRole("table")).toBeNull());
      } else {
        expect(screen.getByRole("table")).toBeTruthy();
      }
    };
    const emptyGroups = (
      ids: readonly string[] = ["folder-1"],
      active = true,
    ) => ({
      initial: active ? ["folder"] : [],
      fields: [
        {
          id: "folder",
          label: "Folder",
          getGroupId: (_row: Row) => "folder-1",
          getGroupIds: () => ids,
          renderGroupLabel: () => "Empty folder",
          renderEmptyGroup: () => "No courses in this folder",
        },
      ],
    });

    it("renders empty folders and keeps their actions available with no resource rows", async () => {
      const rename = vi.fn();
      const grouping = emptyGroups();
      render(
        <DataTable<Row>
          columnDefs={columns}
          rowData={[]}
          features={{
            pagination: false,
            gallery: { name: "name" },
            grouping: {
              ...grouping,
              fields: grouping.fields.map((field) => ({
                ...field,
                actions: [{ name: "Rename folder", onClick: rename }],
              })),
            },
          }}
        />,
      );
      await selectView();
      expect(screen.getByText("Empty folder")).toBeTruthy();
      expect(screen.getByText("No courses in this folder")).toBeTruthy();
      expect(screen.queryByText("No results found")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Actions" }));
      fireEvent.click(
        await screen.findByRole("menuitem", {
          name: "Rename folder",
        }),
      );
      expect(rename).toHaveBeenCalledWith("folder-1");
    });

    it.each(["inactive", "no groups"])(
      "retains the normal empty state when grouping is %s",
      async (mode) => {
        render(
          <DataTable<Row>
            columnDefs={columns}
            rowData={[]}
            features={{
              gallery: { name: "name" },
              grouping: emptyGroups(
                mode === "no groups" ? [] : ["folder-1"],
                mode !== "inactive",
              ),
            }}
          />,
        );
        await selectView();
        expect(screen.getByText("No results found")).toBeTruthy();
        expect(screen.queryByText("Empty folder")).toBeNull();
      },
    );

    it.each(["loading", "error"] as const)(
      "preserves the %s state without showing empty-group messages or controls",
      async (status) => {
        render(
          <DataTable<Row>
            columnDefs={columns}
            rowData={[]}
            features={{ gallery: { name: "name" }, grouping: emptyGroups() }}
            status={
              status === "loading"
                ? { loading: true }
                : { error: "Unable to load folders" }
            }
          />,
        );
        await selectView();
        expect(
          screen.getByText(
            status === "loading" ? "Loading..." : "Unable to load folders",
          ),
        ).toBeTruthy();
        if (view === "table" && status === "loading") {
          expect(screen.getByText("Empty folder")).toBeTruthy();
        } else {
          expect(screen.queryByText("Empty folder")).toBeNull();
        }
        expect(screen.queryByText("No courses in this folder")).toBeNull();
        expect(
          screen.queryByRole("button", { name: "Empty folder" }),
        ).toBeNull();
      },
    );
  },
);

describe("DataTable model", () => {
  it("formats numbers as localized decimals, percentages, and currencies without losing zero", () => {
    render(
      <DataTable
        rowData={[{ amount: 1234.5, ratio: 0.125, zero: 0 }]}
        features={{
          search: false,
          sorting: false,
          columnVisibility: false,
          pagination: false,
        }}
        columnDefs={[
          {
            field: "amount",
            headerName: "Amount",
            type: "number",
            typeOptions: {
              locale: "en-US",
              style: "currency",
              currency: "USD",
            },
          },
          {
            field: "ratio",
            headerName: "Ratio",
            type: "number",
            typeOptions: {
              locale: "en-US",
              style: "percent",
              maximumFractionDigits: 1,
            },
          },
          {
            field: "zero",
            headerName: "Zero",
            type: "number",
            typeOptions: { locale: "fr", minimumFractionDigits: 2 },
          },
        ]}
      />,
    );
    expect(screen.getByText("$1,234.50").className).toContain("text-left");
    expect(screen.getByText("12.5%")).toBeTruthy();
    expect(screen.getByText("0,00")).toBeTruthy();
  });

  it("sorts numbers numerically while treating coercible strings and non-finite inputs as empty", () => {
    const input = [
      { n: 10 },
      { n: -2 },
      { n: 0 },
      { n: 1.5 },
      { n: "2" },
      { n: Infinity },
      { n: NaN },
      { n: null },
    ];
    const columns = normalizeDataTableColumns<(typeof input)[number]>([
      { field: "n", headerName: "Number", type: "number" },
    ]);
    const rows = buildDataTableRows(input, columns);
    expect(
      sortDataTableRows(rows, columns, [{ id: "n", direction: "asc" }]).map(
        (row) => row.index,
      ),
    ).toEqual([1, 2, 3, 0, 4, 5, 6, 7]);
    expect(
      sortDataTableRows(rows, columns, [{ id: "n", direction: "desc" }]).map(
        (row) => row.index,
      ),
    ).toEqual([0, 3, 2, 1, 4, 5, 6, 7]);
    expect(getDataTableExportValue(rows[2], columns[0])).toBe(0);
    for (const row of rows.slice(4))
      expect(getDataTableExportValue(row, columns[0])).toBeNull();
    expect(filterDataTableRows(rows, columns, "Infinity")).toHaveLength(0);
  });

  it("searches formatted and raw numbers and keeps raw numbers in exports unless requested otherwise", () => {
    const input = [{ n: 0.125 }];
    const columns = normalizeDataTableColumns<(typeof input)[number]>([
      {
        field: "n",
        headerName: "Percent",
        type: "number",
        typeOptions: {
          locale: "en-US",
          style: "percent",
          maximumFractionDigits: 1,
        },
      },
    ]);
    const rows = buildDataTableRows(input, columns);
    expect(filterDataTableRows(rows, columns, "12.5%")).toHaveLength(1);
    expect(filterDataTableRows(rows, columns, "0.125")).toHaveLength(1);
    expect(getDataTableExportValue(rows[0], columns[0])).toBe(0.125);
    const formatted = normalizeDataTableColumns<(typeof input)[number]>([
      {
        field: "n",
        headerName: "Percent",
        type: "number",
        typeOptions: {
          locale: "en-US",
          style: "percent",
          maximumFractionDigits: 1,
          exportFormat: "formatted",
        },
      },
    ]);
    expect(getDataTableExportValue(rows[0], formatted[0])).toBe("12.5%");
  });

  it("renders read-only booleans and treats string booleans as empty", () => {
    render(
      <DataTable
        rowData={[{ flag: true }, { flag: false }, { flag: "false" }]}
        features={{
          search: false,
          sorting: false,
          columnVisibility: false,
          pagination: false,
        }}
        columnDefs={[
          {
            field: "flag",
            headerName: "Enabled",
            type: "boolean",
            typeOptions: {
              trueLabel: "Oui",
              falseLabel: "Non",
              emptyLabel: "Missing",
            },
          },
        ]}
      />,
    );
    const checkboxes = screen.getAllByRole("checkbox", { name: "Enabled" });
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0].getAttribute("aria-checked")).toBe("true");
    expect(checkboxes[1].getAttribute("aria-checked")).toBe("false");
    for (const checkbox of checkboxes)
      expect(checkbox.getAttribute("aria-readonly")).toBe("true");
    expect(screen.queryByText("Oui")).toBeNull();
    expect(screen.queryByText("Non")).toBeNull();
    expect(screen.getByText("Missing")).toBeTruthy();
  });

  it("keeps boolean editing controlled, passes row context, and respects disabled rows without triggering row clicks", () => {
    const onChange = vi.fn();
    const onRowClicked = vi.fn();
    const input = [
      { id: "editable", flag: false },
      { id: "locked", flag: true },
    ];
    const columns: DataTableColDef<(typeof input)[number]>[] = [
      {
        field: "flag",
        headerName: "Enabled",
        type: "boolean",
        typeOptions: {
          getAriaLabel: (row) => `Toggle ${row.id}`,
          onChange,
          disabled: (row) => row.id === "locked",
        },
      },
    ];
    const { rerender } = render(
      <DataTable
        columnDefs={columns}
        rowData={input}
        onRowClicked={onRowClicked}
      />,
    );
    const editable = screen.getByRole("checkbox", { name: "Toggle editable" });
    const toggleCell = editable.closest("[data-slot=data-table-boolean-cell]");
    expect(toggleCell?.className).toContain("has-[:focus-visible]:outline-2");
    expect(toggleCell?.className).toContain(
      "has-[:focus-visible]:-outline-offset-2",
    );
    fireEvent.click(editable);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      value: true,
      row: input[0],
    });
    expect(editable.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(screen.getByRole("checkbox", { name: "Toggle locked" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onRowClicked).not.toHaveBeenCalled();
    rerender(
      <DataTable
        columnDefs={columns}
        rowData={input.map((row) => ({ ...row, flag: true }))}
        onRowClicked={onRowClicked}
      />,
    );
    expect(
      screen
        .getByRole("checkbox", { name: "Toggle editable" })
        .getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("sorts and exports actual booleans, preserving false and searching localized labels", () => {
    const input = [
      { flag: true },
      { flag: false },
      { flag: null },
      { flag: "false" },
    ];
    const columns = normalizeDataTableColumns<(typeof input)[number]>([
      {
        field: "flag",
        headerName: "Enabled",
        type: "boolean",
        typeOptions: { trueLabel: "Oui", falseLabel: "Non" },
      },
    ]);
    const rows = buildDataTableRows(input, columns);
    expect(
      sortDataTableRows(rows, columns, [{ id: "flag", direction: "asc" }]).map(
        (row) => row.index,
      ),
    ).toEqual([1, 0, 2, 3]);
    expect(
      sortDataTableRows(rows, columns, [{ id: "flag", direction: "desc" }]).map(
        (row) => row.index,
      ),
    ).toEqual([0, 1, 2, 3]);
    expect(
      filterDataTableRows(rows, columns, "Non").map((row) => row.index),
    ).toEqual([1]);
    expect(
      filterDataTableRows(rows, columns, "false").map((row) => row.index),
    ).toEqual([1]);
    expect(getDataTableExportValue(rows[1], columns[0])).toBe(false);
    expect(getDataTableExportValue(rows[3], columns[0])).toBeNull();
    const formatted = normalizeDataTableColumns<(typeof input)[number]>([
      {
        field: "flag",
        headerName: "Enabled",
        type: "boolean",
        typeOptions: {
          falseLabel: "Non",
          exportFormat: "formatted",
          nulls: "first",
        },
      },
    ]);
    expect(getDataTableExportValue(rows[1], formatted[0])).toBe("Non");
    expect(
      sortDataTableRows(rows, formatted, [
        { id: "flag", direction: "asc" },
      ]).map((row) => row.index),
    ).toEqual([2, 3, 1, 0]);
  });

  it("formats calendar dates without shifting them and timestamps in the configured zone", () => {
    const { container } = render(
      <DataTable
        rowData={[{ day: "2026-09-23", instant: "2026-09-23T01:30:00Z" }]}
        features={{
          search: false,
          sorting: false,
          columnVisibility: false,
          pagination: false,
        }}
        columnDefs={[
          {
            field: "day",
            headerName: "Date",
            type: "date",
            typeOptions: {
              locale: "en-US",
              timeZone: "America/Los_Angeles",
              dateStyle: "long",
            },
          },
          {
            field: "instant",
            headerName: "Timestamp",
            type: "dateTime",
            typeOptions: {
              locale: "en-US",
              timeZone: "America/Los_Angeles",
              hour12: false,
            },
          },
        ]}
      />,
    );
    expect(screen.getByText("September 23, 2026")).toBeTruthy();
    const times = container.querySelectorAll("time");
    expect(times[0].dateTime).toBe("2026-09-23");
    expect(times[1].dateTime).toBe("2026-09-23T01:30:00.000Z");
    expect(times[1].textContent).toContain("Sep 22, 2026");
    expect(times[1].textContent).toContain("18:30");
  });

  it("sorts mixed timestamp inputs chronologically with invalid and missing values last in both directions", () => {
    const input = [
      { id: "late", at: "2026-09-23T01:00:00-04:00" },
      { id: "early", at: new Date("2026-09-23T03:00:00Z") },
      { id: "middle", at: "2026-09-23T04:00:00Z" },
      { id: "epoch", at: 0 },
      { id: "missing", at: null },
      { id: "invalid", at: "not a date" },
    ];
    const resolved = normalizeDataTableColumns<(typeof input)[number]>([
      { field: "at", headerName: "At", type: "dateTime" },
    ]);
    const rows = buildDataTableRows(input, resolved);
    expect(
      sortDataTableRows(rows, resolved, [{ id: "at", direction: "asc" }]).map(
        (row) => row.data.id,
      ),
    ).toEqual(["epoch", "early", "middle", "late", "missing", "invalid"]);
    expect(
      sortDataTableRows(rows, resolved, [{ id: "at", direction: "desc" }]).map(
        (row) => row.data.id,
      ),
    ).toEqual(["late", "middle", "early", "epoch", "missing", "invalid"]);
    const nullsFirst = normalizeDataTableColumns<(typeof input)[number]>([
      {
        field: "at",
        headerName: "At",
        type: "dateTime",
        typeOptions: { nulls: "first" },
      },
    ]);
    expect(
      sortDataTableRows(rows, nullsFirst, [{ id: "at", direction: "desc" }])
        .slice(0, 2)
        .map((row) => row.data.id),
    ).toEqual(["missing", "invalid"]);
  });

  it("searches localized date labels and ISO values and exports canonical or formatted dates", () => {
    const input = [{ at: "2026-09-23T01:30:00-04:00" }];
    const resolved = normalizeDataTableColumns<(typeof input)[number]>([
      {
        field: "at",
        headerName: "At",
        type: "dateTime",
        typeOptions: {
          locale: "fr",
          timeZone: "UTC",
          dateStyle: "long",
          hour12: false,
        },
      },
    ]);
    const rows = buildDataTableRows(input, resolved);
    expect(filterDataTableRows(rows, resolved, "septembre")).toHaveLength(1);
    expect(filterDataTableRows(rows, resolved, "2026-09-23")).toHaveLength(1);
    expect(filterDataTableRows(rows, resolved, "05:30")).toHaveLength(1);
    expect(getDataTableExportValue(rows[0], resolved[0])).toBe(
      "2026-09-23T05:30:00.000Z",
    );
    const formatted = normalizeDataTableColumns<(typeof input)[number]>([
      {
        field: "at",
        headerName: "At",
        type: "date",
        typeOptions: {
          locale: "fr",
          dateStyle: "long",
          exportFormat: "formatted",
        },
      },
    ]);
    expect(getDataTableExportValue(rows[0], formatted[0])).toBe(
      "23 septembre 2026",
    );
    expect(rows[0].values.get("at")).toBe(input[0].at);
  });

  it.each([
    ["date", "2026-02-30"],
    ["date", "2025-02-29"],
    ["date", new Date(NaN)],
    ["date", Infinity],
    ["date", "09/23/2026"],
    ["dateTime", "2026-09-23"],
    ["dateTime", "2026-09-23T12:00:00"],
    ["dateTime", "2026-02-30T12:00:00Z"],
    ["dateTime", "2026-09-23T25:00:00Z"],
  ] as const)(
    "treats invalid or ambiguous %s input %s as empty",
    (type, at) => {
      const input = [{ at }];
      const colDefs: DataTableColDef<(typeof input)[number]>[] = [
        {
          field: "at",
          headerName: "At",
          type,
          typeOptions: { emptyLabel: "No date" },
        },
      ];
      render(
        <DataTable
          rowData={input}
          columnDefs={colDefs}
          features={{
            search: false,
            sorting: false,
            columnVisibility: false,
            pagination: false,
          }}
        />,
      );
      expect(screen.getByText("No date")).toBeTruthy();
      const resolved = normalizeDataTableColumns(colDefs);
      expect(
        getDataTableExportValue(
          buildDataTableRows(input, resolved)[0],
          resolved[0],
        ),
      ).toBeNull();
    },
  );

  it("exports leap-day calendar values unchanged and preserves date display overrides", () => {
    const input = [{ at: "2024-02-29" }];
    const colDefs: DataTableColDef<(typeof input)[number]>[] = [
      {
        field: "at",
        headerName: "At",
        type: "date",
        valueFormatter: () => "Custom date",
      },
    ];
    const resolved = normalizeDataTableColumns(colDefs);
    expect(
      getDataTableExportValue(
        buildDataTableRows(input, resolved)[0],
        resolved[0],
      ),
    ).toBe("2024-02-29");
    const { rerender } = render(
      <DataTable columnDefs={colDefs} rowData={input} />,
    );
    expect(screen.getByText("Custom date")).toBeTruthy();
    rerender(
      <DataTable
        columnDefs={[{ ...colDefs[0], cellRenderer: () => "Custom cell" }]}
        rowData={input}
      />,
    );
    expect(screen.getByText("Custom cell")).toBeTruthy();
  });

  it("opens read-only icon lists without per-item actions or activating the row", async () => {
    const onRowClicked = vi.fn();
    const member = { value: "ada", label: "Ada", imageSrc: "/ada.png" };
    render(
      <DataTable
        columnDefs={[
          {
            colId: "members",
            headerName: "Members",
            type: "list",
            typeOptions: {
              emptyLabel: "No members",
              display: "icon",
              getItems: () => [member],
            },
          },
        ]}
        rowData={[data[0]]}
        onRowClicked={onRowClicked}
      />,
    );
    expect(screen.queryByRole("button", { name: "Ada" })).toBeNull();
    expect(
      screen.getByLabelText("Ada").querySelector("[aria-hidden=true]")
        ?.className,
    ).toContain("text-secondary-foreground");
    fireEvent.click(screen.getByRole("button", { name: "View all items" }));
    const menu = await screen.findByRole("menu");
    const item = within(menu).getByRole("menuitem", { name: "Ada" });
    expect(item.hasAttribute("aria-haspopup")).toBe(false);
    fireEvent.click(item);
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(onRowClicked).not.toHaveBeenCalled();
  });

  it.each([1, 3, 4])(
    "opens a read-only dropdown for %i list items while keeping name previews",
    async (count) => {
      const items = ["Ada", "Grace", "Linus", "Margaret"]
        .slice(0, count)
        .map((label) => ({ value: label, label }));
      render(
        <DataTableListCell emptyLabel="Empty" display="list" items={items} />,
      );
      const trigger = screen.getByRole("button", { name: "View all items" });
      expect(trigger.textContent).toContain("Ada");
      fireEvent.click(trigger);
      const menu = await screen.findByRole("menu");
      for (const item of items) {
        const menuItem = within(menu).getByRole("menuitem", {
          name: item.label,
        });
        expect(menuItem.hasAttribute("aria-haspopup")).toBe(false);
      }
    },
  );

  it("does not open an empty read-only list", () => {
    render(<DataTableListCell emptyLabel="Empty" items={[]} />);
    expect(screen.getByText("Empty")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("runs a primary list item action with row context without opening a submenu or activating the row", async () => {
    const onItemClick = vi.fn();
    const onRowClicked = vi.fn();
    const item = { value: "resource-1", label: "Resource one" };
    render(
      <DataTable
        columnDefs={[
          {
            colId: "resources",
            headerName: "Resources",
            type: "list",
            typeOptions: {
              emptyLabel: "Empty",
              getItems: () => [item],
              onItemClick,
            },
          },
        ]}
        rowData={[data[0]]}
        onRowClicked={onRowClicked}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "View all items" }));
    const menuItem = await screen.findByRole("menuitem", { name: item.label });
    expect(menuItem.hasAttribute("aria-haspopup")).toBe(false);
    fireEvent.click(menuItem);
    expect(onItemClick).toHaveBeenCalledWith({ item, row: data[0] });
    expect(onRowClicked).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("opens item actions from an explicit roster without activating the row", async () => {
    const onAction = vi.fn();
    const onRowClicked = vi.fn();
    const member = { value: "ada", label: "Ada" };
    render(
      <DataTable
        columnDefs={[
          {
            colId: "members",
            headerName: "Members",
            type: "list",
            typeOptions: {
              actionsLabel: "Member actions",
              display: "icon",
              emptyLabel: "No members",
              getItems: () => [member],
              itemActions: [
                { name: "Impersonate", onClick: onAction },
                { name: "Hidden", onClick: onAction, visible: () => false },
                {
                  name: "Ban",
                  onClick: onAction,
                  disabled: () => true,
                  variant: "destructive",
                },
              ],
            },
          },
        ]}
        onRowClicked={onRowClicked}
        rowData={[data[0]]}
      />,
    );

    expect(screen.queryByRole("button", { name: "Ada" })).toBeNull();
    const listTrigger = screen.getByRole("button", { name: "Member actions" });
    expect(listTrigger.className).toContain("h-full");
    expect(listTrigger.className).toContain("w-full");
    expect(listTrigger.querySelector(".lucide-chevron-down")).toBeTruthy();
    fireEvent.click(listTrigger);
    expect(screen.queryByRole("menuitem", { name: "Impersonate" })).toBeNull();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Ada" }));
    expect(screen.queryByRole("menuitem", { name: "Hidden" })).toBeNull();
    expect(
      screen
        .getByRole("menuitem", { name: "Ban" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("menuitem", { name: "Impersonate" }));
    expect(onAction).toHaveBeenCalledWith({ item: member, row: data[0] });
    expect(onRowClicked).not.toHaveBeenCalled();
  });

  it("expands overflow into a read-only list", async () => {
    render(
      <DataTableListSummary
        emptyLabel="Empty"
        display="icon"
        visibleCount={1}
        items={[
          { value: "ada", label: "Ada" },
          { value: "grace", label: "Grace" },
        ]}
      />,
    );
    expect(screen.getByText("+1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "View all items" }));
    fireEvent.click(await screen.findByText("Grace"));
    expect(screen.queryByRole("button", { name: "Grace" })).toBeNull();
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("edits an icon list through the cell picker with row context", async () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(288);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
    const onAdd = vi.fn();
    const onAction = vi.fn();
    const onRowAction = vi.fn();
    const onRowClicked = vi.fn();
    const ada = { value: "ada", label: "Ada" };
    const grace = { value: "grace", label: "Grace" };
    const hopper = { value: "hopper", label: "Hopper" };
    render(
      <DataTable
        columnDefs={[
          {
            colId: "members",
            headerName: "Members",
            type: "list",
            typeOptions: {
              emptyLabel: "Empty",
              actionsLabel: "Member actions",
              display: "icon",
              manageLabel: "Manage members",
              getItems: () => [ada],
              getOptions: () => [ada, grace, hopper],
              onAdd,
              itemActions: [{ name: "Impersonate", onClick: onAction }],
            },
          },
        ]}
        features={{
          rowActions: {
            items: [{ name: "Open row", onClick: onRowAction }],
          },
        }}
        rowData={[data[0]]}
        onRowClicked={onRowClicked}
      />,
    );
    expect(screen.queryByRole("button", { name: "Ada" })).toBeNull();
    const listTrigger = screen.getByRole("button", { name: "Manage members" });
    expect(listTrigger.className).toContain("h-full");
    expect(listTrigger.className).toContain("w-full");
    expect(listTrigger.querySelector(".lucide-chevron-down")).toBeTruthy();
    fireEvent.click(listTrigger);
    expect(screen.queryByRole("option")).toBeNull();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Ada" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Impersonate" }));
    expect(onAction).toHaveBeenCalledWith({ item: ada, row: data[0] });
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Open row" }));
    expect(onRowAction).toHaveBeenCalledWith(data[0]);
    expect(
      screen.queryByRole("combobox", { name: "Manage members" }),
    ).toBeNull();
    fireEvent.click(listTrigger);
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Add item..." }),
    );
    const search = await screen.findByRole("textbox", {
      name: "Manage members",
    });
    fireEvent.change(search, { target: { value: "gra" } });
    expect(screen.queryByRole("menuitem", { name: "Hopper" })).toBeNull();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Grace" }));
    expect(onAdd).toHaveBeenCalledWith({ value: "grace", row: data[0] });
    expect(listTrigger.getAttribute("aria-expanded")).toBe("true");
    expect(
      screen.getByRole("textbox", { name: "Manage members" }),
    ).toBeTruthy();
    expect(onRowClicked).not.toHaveBeenCalled();
  });

  it("keeps lists read-only when no editing callbacks are supplied", () => {
    render(
      <DataTableListCell
        emptyLabel="Empty"
        manageLabel="Manage members"
        items={[{ value: "ada", label: "Ada" }]}
        options={[{ value: "ada", label: "Ada" }]}
      />,
    );
    expect(screen.getByText("Ada")).toBeTruthy();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("supports add-only lists without removing existing selections", async () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(288);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
    const onAdd = vi.fn();
    render(
      <DataTableListCell
        emptyLabel="Empty"
        manageLabel="Manage members"
        items={[{ value: "ada", label: "Ada" }]}
        options={[
          { value: "ada", label: "Ada" },
          { value: "grace", label: "Grace" },
        ]}
        onAdd={onAdd}
      />,
    );
    expect(
      screen.queryByRole("combobox", { name: "Manage members" }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Manage members" }));
    expect(screen.getAllByText("Ada")).toHaveLength(2);
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Add item..." }),
    );
    expect(
      await screen.findByRole("textbox", { name: "Manage members" }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("menuitem", { name: "Grace" }));
    expect(onAdd).toHaveBeenCalledWith("grace");
  });

  it("uses list labels for searchable and sortable model values", () => {
    const resolved = normalizeDataTableColumns<Row>([
      {
        colId: "members",
        headerName: "Members",
        type: "list",
        typeOptions: {
          emptyLabel: "Empty",
          getItems: (row) => [
            { label: row.id === "one" ? "Grace" : "Ada", value: row.id },
          ],
        },
      },
    ]);
    const rows = buildDataTableRows(data.slice(0, 2), resolved);
    expect(rows[0].values.get("members")).toBe("Grace");
    expect(
      filterDataTableRows(rows, resolved, "ada").map((row) => row.data.id),
    ).toEqual(["two"]);
    expect(
      sortDataTableRows(rows, resolved, [
        { id: "members", direction: "asc" },
      ]).map((row) => row.data.id),
    ).toEqual(["two", "one"]);
  });
  it("edits a standalone list without activating the containing row", async () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(288);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
    const onRowClicked = vi.fn();
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    render(
      <DataTable
        columnDefs={[
          { field: "name", headerName: "Name" },
          {
            colId: "relationships",
            headerName: "Collections",
            cellRenderer: () => (
              <DataTableListCell
                emptyLabel="No collections"
                manageLabel="Manage collections"
                onAdd={onAdd}
                onRemove={onRemove}
                options={[{ value: "collection", label: "Collection" }]}
                items={[]}
              />
            ),
          },
        ]}
        rowData={[data[0]]}
        onRowClicked={onRowClicked}
      />,
    );

    const listTrigger = screen.getByRole("button", {
      name: "Manage collections",
    });
    fireEvent.click(listTrigger);
    expect(
      screen
        .getByRole("menu")
        .querySelectorAll("[data-slot=dropdown-menu-separator]"),
    ).toHaveLength(1);
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Add item..." }),
    );
    const option = await screen.findByRole("menuitem", { name: "Collection" });
    expect(option.querySelector(".rounded-full")).toBeNull();
    expect(onRowClicked).not.toHaveBeenCalled();
    fireEvent.click(option);
    expect(onAdd).toHaveBeenCalledWith("collection");
    expect(onRowClicked).not.toHaveBeenCalled();
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Collection" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledWith("collection");
    expect(listTrigger.getAttribute("aria-expanded")).toBe("true");
    expect(onRowClicked).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Alpha"));
    expect(onRowClicked).toHaveBeenCalledWith(data[0]);
  });

  it("requires stable row IDs for stateful row features", () => {
    expect(() =>
      render(
        <DataTable
          columnDefs={columns}
          features={{ selection: {} }}
          rowData={data}
        />,
      ),
    ).toThrow("requires getRowId");
  });

  it("renders cell renderers as components and preserves intentional null", () => {
    const { rerender } = render(
      <DataTable
        columnDefs={[
          { field: "name", headerName: "Name" },
          { field: "score", headerName: "Score", cellRenderer: HookCell },
        ]}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Score" }));
    fireEvent.click(screen.getByText("Hide column"));
    expect(screen.queryByRole("button", { name: "Score" })).toBeNull();

    rerender(
      <DataTable
        columnDefs={[
          {
            field: "name",
            headerName: "Name",
            cellRenderer: () => null,
            valueFormatter: () => "unexpected fallback",
          },
        ]}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );
    expect(screen.queryByText("unexpected fallback")).toBeNull();
    expect(screen.queryByText("Alpha")).toBeNull();
  });

  it("opens grouped Menubar controls within a menu group", async () => {
    render(
      <DataTable
        columnDefs={columns}
        features={{
          grouping: {
            fields: [
              {
                id: "name",
                label: "Name group",
                getGroupId: (row) => row.name,
              },
            ],
          },
        }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    expect(
      await screen.findByRole("menuitemcheckbox", { name: "Name group" }),
    ).toBeTruthy();
  });

  it("renders custom controls in the Menubar", async () => {
    render(
      <DataTable
        columnDefs={columns}
        features={{
          columnVisibility: false,
          pagination: false,
          search: false,
          sorting: false,
          toolbar: {
            items: (
              <MenubarMenu>
                <MenubarTrigger>Access status</MenubarTrigger>
              </MenubarMenu>
            ),
          },
        }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    expect(
      await screen.findByRole("menuitem", { name: "Access status" }),
    ).toBeTruthy();
  });

  it("uses the explicit table locale for Filter and View fallback labels", async () => {
    render(
      <DataTable
        columnDefs={columns}
        rowData={data}
        locale="fr"
        features={{ gallery: { name: "name" } }}
        initialState={{
          sort: [{ id: "name", direction: "asc" }],
          filters: [
            { id: "name", kind: "text", operator: "equals", value: "Alpha" },
          ],
        }}
      />,
    );
    const filter = screen.getByRole("button", { name: "Filtres" });
    const view = screen.getByRole("button", { name: "Affichage" });
    expect(filter.getAttribute("aria-description")).toBe("Filtres actifs");
    expect(view.getAttribute("aria-description")).toBe(
      "Réglages d’affichage actifs",
    );
    fireEvent.click(view);
    expect(
      await screen.findByRole("group", { name: "Disposition" }),
    ).toBeDefined();
  });

  it("runs an app export with no loaded rows, prevents duplicates, and restores the menu after failure", async () => {
    let rejectExport = (_error: Error) => {};
    const pending = new Promise<void>((_resolve, reject) => {
      rejectExport = reject;
    });
    const onExport = vi
      .fn<() => Promise<void>>()
      .mockReturnValueOnce(pending)
      .mockResolvedValue(undefined);
    const onError = vi.fn();
    const action = {
      id: "all",
      label: "Exporter tous les résultats",
      onExport,
    };
    render(
      <DataTable
        columnDefs={columns}
        rowData={[]}
        locale="fr"
        features={{
          export: {
            baseName: "records",
            builtIn: false,
            actions: [action],
            onError,
          },
          pagination: { mode: "server", rowCount: 100 },
        }}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Exporter" });
    fireEvent.click(trigger);
    const item = await screen.findByRole("menuitem", { name: action.label });
    expect(screen.queryByRole("menuitem", { name: "CSV" })).toBeNull();
    fireEvent.click(item);
    fireEvent.click(item);
    expect(onExport).toHaveBeenCalledTimes(1);
    expect(trigger.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(trigger);
    expect(onExport).toHaveBeenCalledTimes(1);

    const error = new Error("private server detail");
    await act(async () => rejectExport(error));
    expect(onError).toHaveBeenCalledExactlyOnceWith(error, action);
    expect(screen.getByRole("alert").textContent).toBe(
      "L’exportation a échoué. Veuillez réessayer.",
    );
    expect(screen.queryByText(error.message)).toBeNull();
    expect(trigger.getAttribute("aria-busy")).toBe("false");

    fireEvent.click(trigger);
    fireEvent.click(
      await screen.findByRole("menuitem", { name: action.label }),
    );
    await waitFor(() =>
      expect(trigger.getAttribute("aria-busy")).toBe("false"),
    );
    expect(onExport).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("offers custom actions alongside built-in formats and respects disabled actions", async () => {
    const onExport = vi.fn();
    const onDisabledExport = vi.fn();
    render(
      <DataTable
        columnDefs={columns}
        rowData={data}
        features={{
          export: {
            baseName: "records",
            actions: [
              { id: "allowed", label: "All results", onExport },
              {
                id: "disabled",
                label: "Unavailable",
                disabled: true,
                onExport: onDisabledExport,
              },
            ],
          },
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(await screen.findByRole("menuitem", { name: "CSV" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "JSON" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "PDF" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "XLSX" })).toBeTruthy();
    fireEvent.click(screen.getByRole("menuitem", { name: "Unavailable" }));
    expect(onDisabledExport).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("menuitem", { name: "All results" }));
    await waitFor(() => expect(onExport).toHaveBeenCalledOnce());
  });

  it("reports synchronous export failures and supports retry without an error callback", async () => {
    const onExport = vi.fn<() => void>().mockImplementationOnce(() => {
      throw new Error("failed");
    });
    render(
      <DataTable
        columnDefs={columns}
        rowData={data}
        features={{
          export: {
            baseName: "records",
            actions: [{ id: "all", label: "All results", onExport }],
          },
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "All results" }),
    );
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "All results" }),
    );
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(onExport).toHaveBeenCalledTimes(2);
  });

  it.each([undefined, "currentPage", "filteredRows"] as const)(
    "preserves built-in CSV scope %s, filtering, and visible columns",
    async (scope) => {
      const createObjectURL = vi.fn((_blob: Blob) => "blob:export");
      vi.stubGlobal(
        "URL",
        class extends URL {
          static override createObjectURL = createObjectURL;
          static override revokeObjectURL = vi.fn();
        },
      );
      const click = vi
        .spyOn(HTMLAnchorElement.prototype, "click")
        .mockImplementation(() => {});
      render(
        <DataTable
          columnDefs={[
            ...columns,
            {
              colId: "private",
              headerName: "Private",
              valueGetter: () => "not exported",
            },
          ]}
          rowData={[...data, { id: "four", name: "Zed", score: 15 }]}
          initialState={{ page: 0, pageSize: 1, globalFilter: "a" }}
          features={{
            export: { baseName: "records", scope },
            pagination: { mode: "client" },
          }}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Private" }));
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Hide column" }),
      );
      fireEvent.click(screen.getByRole("button", { name: "Export" }));
      fireEvent.click(await screen.findByRole("menuitem", { name: "CSV" }));
      expect(click).toHaveBeenCalledOnce();
      const blob = createObjectURL.mock.calls[0]![0];
      expect(blob).toBeInstanceOf(Blob);
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(Schema.decodeUnknownSync(Schema.String)(reader.result));
        reader.onerror = reject;
        reader.readAsText(blob);
      });
      expect(content).toBe(
        scope === "currentPage"
          ? "Name,Score\nAlpha,30"
          : "Name,Score\nAlpha,30\nBeta,10\nGamma,20",
      );
    },
  );

  it("exports the current sorted page as a typed workbook", async () => {
    const createObjectURL = vi.fn((_blob: Blob) => "blob:export");
    vi.stubGlobal(
      "URL",
      class extends URL {
        static override createObjectURL = createObjectURL;
        static override revokeObjectURL = vi.fn();
      },
    );
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    render(
      <DataTable
        columnDefs={[
          { field: "name", headerName: "Name" },
          { field: "score", headerName: "Score", type: "number" },
        ]}
        rowData={[...data, { id: "four", name: "Zed", score: 1 }]}
        initialState={{
          page: 0,
          pageSize: 2,
          globalFilter: "a",
          sort: [{ id: "score", direction: "asc" }],
        }}
        features={{
          export: { baseName: "records", scope: "currentPage" },
          pagination: { mode: "client" },
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "XLSX" }));

    expect(click).toHaveBeenCalledOnce();
    expect(click.mock.instances[0]).toHaveProperty("download", "records.xlsx");
    const blob = createObjectURL.mock.calls[0]![0];
    const expected = encodeExportDocument(
      {
        headers: ["Name", "Score"],
        rows: [
          ["Beta", 10],
          ["Gamma", 20],
        ],
      },
      "xlsx",
    );
    const readBytes = (file: Blob) =>
      new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(
            Schema.decodeUnknownSync(Schema.instanceOf(ArrayBuffer))(
              reader.result,
            ),
          );
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
      });
    expect(new Uint8Array(await readBytes(blob))).toEqual(
      new Uint8Array(await readBytes(expected)),
    );
  });

  it("opens nested column sorting controls", async () => {
    render(
      <DataTable
        columnDefs={columns}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Name" }));

    expect(await screen.findByText("Ascending")).toBeTruthy();
    expect(await screen.findByText("Descending")).toBeTruthy();
  });

  it("opens column header sorting and visibility controls", async () => {
    render(
      <DataTable
        columnDefs={columns}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Name" }));

    expect(await screen.findByText("Ascending")).toBeTruthy();
    expect(await screen.findByText("Descending")).toBeTruthy();
    fireEvent.click(await screen.findByText("Hide column"));

    expect(screen.queryByRole("button", { name: "Name" })).toBeNull();
  });

  it("opens row actions within a menu group", async () => {
    const onClick = vi.fn();
    render(
      <DataTable
        columnDefs={columns}
        features={{
          rowActions: {
            items: [{ name: "Open row", onClick }],
          },
        }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    const actionButton = screen.getAllByRole("button", { name: "Actions" })[0]!;
    fireEvent.click(actionButton);

    fireEvent.click(await screen.findByRole("menuitem", { name: "Open row" }));
    expect(onClick.mock.calls[0]?.[0]).toEqual(data[0]);
  });

  it("renders all rows by default and shows 100 rows when opted into pagination", async () => {
    const rows = Array.from({ length: 101 }, (_, index) => ({
      id: `row-${index}`,
      name: `Record ${index + 1}`,
      score: index,
    }));
    const { rerender } = render(
      <DataTable
        columnDefs={columns}
        rowData={rows}
        features={{ virtualization: false }}
      />,
    );
    expect(screen.getByText("Record 101")).toBeTruthy();
    expect(screen.getByText("101 results")).toBeTruthy();
    expect(screen.queryByRole("combobox", { name: "Page size" })).toBeNull();

    rerender(
      <DataTable
        columnDefs={columns}
        rowData={rows}
        features={{ virtualization: false, pagination: { mode: "client" } }}
      />,
    );
    await screen.findByRole("combobox", { name: "Page size" });
    expect(screen.getByText("101 results")).toBeTruthy();
    expect(screen.getByText("Record 100")).toBeTruthy();
    expect(screen.queryByText("Record 101")).toBeNull();
  });

  it("shows rapid search input immediately and requests only the final query", async () => {
    const onStateChange = vi.fn();
    render(
      <DataTable
        columnDefs={columns}
        features={{ pagination: false, selection: {} }}
        getRowId={(row) => row.id}
        onStateChange={onStateChange}
        state={{
          ...state,
          page: 0,
          pageSize: 10,
          globalFilter: "Alpha",
          sort: [{ id: "name", direction: "desc" }],
        }}
        rowData={data}
      />,
    );

    expect(screen.getByDisplayValue("Alpha")).toBeTruthy();
    fireEvent.click(
      screen.getAllByRole("checkbox", { name: "Select row" })[0]!,
    );
    expect(onStateChange).not.toHaveBeenCalled();

    const input = screen.getByRole<HTMLInputElement>("textbox");
    for (const value of ["B", "Be", "Bet", "Beta"]) {
      fireEvent.change(input, { target: { value } });
      expect(input.value).toBe(value);
    }
    expect(onStateChange).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(onStateChange).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          page: 0,
          pageSize: 10,
          globalFilter: "Beta",
          sort: [{ id: "name", direction: "desc" }],
        }),
      ),
    );
    expect(input.value).toBe("Beta");
  });

  it("clears a controlled filter in one click when the URL state omits the cleared field", () => {
    const onStateChange = vi.fn();
    const ControlledTable = () => {
      const [query, setQuery] = useState<DataTablePublicState>({
        ...state,
        globalFilter: "Alpha",
      });
      return (
        <DataTable
          columnDefs={columns}
          rowData={data}
          state={query}
          onStateChange={(next) => {
            onStateChange(next);
            const { globalFilter, ...rest } = next;
            setQuery(globalFilter ? { ...rest, globalFilter } : rest);
          }}
        />
      );
    };
    render(<ControlledTable />);
    expect(screen.getByDisplayValue("Alpha")).toBeTruthy();
    expect(screen.queryByText("Beta")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Filter results..." }));

    expect(onStateChange).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ page: 0, globalFilter: undefined }),
    );
    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("");
    expect(
      screen.queryByRole("button", { name: "Filter results..." }),
    ).toBeNull();
    expect(screen.getByText("Beta")).toBeTruthy();
  });

  it("clears omitted controlled sorting and does not restore initial query values", () => {
    const { rerender } = render(
      <DataTable
        columnDefs={columns}
        rowData={data}
        initialState={{
          globalFilter: "Beta",
          sort: [{ id: "name", direction: "desc" }],
        }}
        state={{
          ...state,
          globalFilter: "Alpha",
          sort: [{ id: "name", direction: "desc" }],
        }}
      />,
    );

    rerender(<DataTable columnDefs={columns} rowData={data} state={state} />);

    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("");
    expect(
      screen
        .getAllByRole("row")
        .slice(1)
        .map((row) => row.textContent),
    ).toEqual(["Alpha30", "Beta10", "Gamma20"]);
  });

  it("searches hidden-by-default ID columns and lets users show them", async () => {
    render(
      <DataTable
        columnDefs={[{ field: "id", headerName: "ID" }, ...columns]}
        initialState={{ columnVisibility: { id: false } }}
        rowData={data}
        features={{ pagination: false }}
      />,
    );

    expect(await screen.findByText("Alpha")).toBeTruthy();
    expect(screen.queryByRole("columnheader", { name: "ID" })).toBeNull();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "two" } });
    await waitFor(() => expect(screen.queryByText("Alpha")).toBeNull());
    expect(screen.getByText("Beta")).toBeTruthy();
    expect(screen.queryByText("Gamma")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const idOption = await screen.findByRole("menuitemcheckbox", {
      name: "ID",
    });
    expect(idOption.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(idOption);
    expect(await screen.findByText("two")).toBeTruthy();
  });

  it.each([
    { visibility: {}, visible: false },
    { visibility: { id: true }, visible: true },
    { visibility: { id: false }, visible: false },
  ])(
    "respects saved visibility $visibility for hidden-by-default columns",
    async ({ visibility, visible }) => {
      localStorage.setItem(
        "data-table:/:id,name,score:table:ui",
        JSON.stringify({
          columnVisibility: visibility,
          columnSizing: {},
          view: "table",
        }),
      );
      render(
        <DataTable
          columnDefs={[{ field: "id", headerName: "ID" }, ...columns]}
          rowData={data}
          initialState={{ columnVisibility: { id: false } }}
          features={{ pagination: false }}
        />,
      );
      expect(await screen.findByText("Alpha")).toBeTruthy();
      expect(screen.queryByText("one") !== null).toBe(visible);
    },
  );

  it("persists internal UI state by route and column identity", async () => {
    const storageKey = "data-table:/:name,score:table:ui";
    const { unmount } = render(
      <DataTable
        columnDefs={columns}
        features={{ pagination: false }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    expect(localStorage.getItem(storageKey)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: "Name" }),
    );
    expect(screen.queryByText("Alpha")).toBeNull();
    await waitFor(() =>
      expect(localStorage.getItem(storageKey)).not.toBeNull(),
    );
    unmount();

    render(
      <DataTable
        columnDefs={columns}
        features={{ pagination: false }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );
    await waitFor(() => expect(screen.queryByText("Alpha")).toBeNull());
  });

  it("persists grouping selection and clearing across table remounts", async () => {
    const storageKey = "data-table:/:name,score:table:ui";
    const table = (
      <DataTable<Row>
        columnDefs={columns}
        rowData={[]}
        features={{
          pagination: false,
          grouping: {
            initial: ["folder"],
            fields: [
              {
                id: "folder",
                label: "Folder",
                getGroupId: () => "folder-1",
                getGroupIds: () => ["folder-1"],
                renderGroupLabel: () => "Saved folder",
              },
            ],
          },
        }}
      />
    );
    const first = render(table);
    expect(await screen.findByText("Saved folder")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: "Folder" }),
    );
    await waitFor(() =>
      expect(localStorage.getItem(storageKey)).toContain('"grouping":[]'),
    );
    first.unmount();

    const second = render(table);
    expect(await screen.findByText("No results found")).toBeTruthy();
    expect(screen.queryByText("Saved folder")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const option = await screen.findByRole("menuitemcheckbox", {
      name: "Folder",
    });
    expect(option.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(option);
    await waitFor(() =>
      expect(localStorage.getItem(storageKey)).toContain(
        '"grouping":["folder"]',
      ),
    );
    second.unmount();

    render(table);
    expect(await screen.findByText("Saved folder")).toBeTruthy();
  });

  it("keeps legacy saved column preferences and uses the initial grouping when none was saved", async () => {
    localStorage.setItem(
      "data-table:/:name,score:table:ui",
      JSON.stringify({
        columnVisibility: { score: false },
        columnSizing: {},
        view: "table",
      }),
    );
    render(
      <DataTable<Row>
        columnDefs={columns}
        rowData={data}
        features={{
          pagination: false,
          grouping: {
            initial: ["folder"],
            fields: [
              {
                id: "folder",
                label: "Folder",
                getGroupId: () => "folder-1",
                renderGroupLabel: () => "Legacy folder",
              },
            ],
          },
        }}
      />,
    );
    expect(await screen.findByText("Legacy folder")).toBeTruthy();
    expect(screen.queryByRole("columnheader", { name: /Score/ })).toBeNull();
    expect(screen.getByText("Alpha")).toBeTruthy();
  });

  it("hides default columns while persisted UI state hydrates", async () => {
    localStorage.setItem(
      "data-table:/:name,score:table:ui",
      JSON.stringify({
        columnVisibility: { name: false },
        columnSizing: {},
        view: "table",
      }),
    );

    render(
      <DataTable
        columnDefs={columns}
        features={{ pagination: false }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    const root = document.querySelector<HTMLElement>("[data-table-root]");
    expect(
      root?.classList.contains("invisible") ||
        screen.queryByText("Alpha") === null,
    ).toBe(true);
    await waitFor(() => expect(root?.className).not.toContain("invisible"));
    expect(screen.queryByText("Alpha")).toBeNull();
  });

  it("highlights group drop targets and moves the dropped row", () => {
    const onMoveToGroup = vi.fn();
    render(
      <DataTable
        columnDefs={columns}
        features={{
          rowActions: { items: [{ name: "Open", onClick: vi.fn() }] },
          grouping: {
            initial: ["name"],
            fields: [
              {
                id: "name",
                label: "Name group",
                getGroupId: (row) => row.name,
                onMoveToGroup,
              },
            ],
          },
        }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    const handle = screen.getAllByRole("button", {
      name: "Drag to reorder",
    })[0];
    const target = document.querySelector<HTMLElement>(
      '[data-table-group="name:Beta"]',
    );
    expect(handle).toBeTruthy();
    expect(target).toBeTruthy();
    if (!handle || !target) return;

    let hitElements: Element[] = [target];
    Object.defineProperty(handle, "setPointerCapture", { value: vi.fn() });
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => hitElements,
    });
    fireEvent.pointerDown(handle, { clientX: 0, clientY: 0, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 16, clientY: 0, pointerId: 1 });

    expect(target.dataset.dropTarget).toBe("true");
    expect(target.className).toContain("outline-primary");
    expect(target.className).toContain("-outline-offset-2");
    expect(target.className).toContain("[&>tr>td:last-child]:z-0");
    expect(
      target.querySelector<HTMLElement>('[data-table-row="two"]')?.dataset
        .dropTarget,
    ).toBeUndefined();

    hitElements = [];
    fireEvent.pointerUp(handle, { clientX: 16, clientY: 0, pointerId: 1 });
    expect(onMoveToGroup).not.toHaveBeenCalled();
    expect(target.dataset.dropTarget).toBeUndefined();

    hitElements = [target];
    fireEvent.pointerDown(handle, { clientX: 0, clientY: 0, pointerId: 2 });
    fireEvent.pointerMove(handle, { clientX: 16, clientY: 0, pointerId: 2 });
    fireEvent.pointerUp(handle, { clientX: 16, clientY: 0, pointerId: 2 });
    expect(onMoveToGroup).toHaveBeenCalledWith(data[0], "Beta");
  });

  it("hides reorder handles when displayed order is transformed", () => {
    const reordering = { onReorder: vi.fn() };
    const { rerender } = render(
      <DataTable
        columnDefs={columns}
        features={{ reordering }}
        getRowId={(row) => row.id}
        initialState={{ sort: [{ id: "name", direction: "asc" }] }}
        rowData={data}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Drag to reorder" }),
    ).toBeNull();

    rerender(
      <DataTable
        columnDefs={columns}
        features={{
          grouping: {
            initial: ["name"],
            fields: [
              { id: "name", label: "Name", getGroupId: (row) => row.name },
            ],
          },
          reordering,
        }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Drag to reorder" }),
    ).toBeNull();
  });

  it("shows an insertion line and reorders sortable rows", () => {
    const onReorder = vi.fn();
    render(
      <DataTable
        columnDefs={columns}
        features={{ pagination: false, reordering: { onReorder } }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );
    const handle = screen.getAllByRole("button", {
      name: "Drag to reorder",
    })[0];
    const target = document.querySelector<HTMLElement>(
      '[data-table-row="two"]',
    );
    expect(handle).toBeTruthy();
    expect(target).toBeTruthy();
    if (!handle || !target) return;

    Object.defineProperty(handle, "setPointerCapture", { value: vi.fn() });
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [target],
    });
    fireEvent.pointerDown(handle, { clientX: 0, clientY: 0, pointerId: 3 });
    fireEvent.pointerMove(handle, { clientX: 16, clientY: 0, pointerId: 3 });

    expect(target.dataset.dropPosition).toBe("after");
    const overlay = document.body.querySelector<HTMLElement>(
      '[aria-hidden="true"].fixed',
    );
    expect(overlay?.style.left).toBe("28px");
    expect(overlay?.style.top).toBe("12px");

    fireEvent.pointerUp(handle, { clientX: 16, clientY: 0, pointerId: 3 });
    expect(onReorder).toHaveBeenCalledWith([data[1], data[0], data[2]]);
    expect(target.dataset.dropPosition).toBeUndefined();
    expect(document.body.contains(overlay)).toBe(false);
  });

  it("includes move up and move down actions for reorderable rows", async () => {
    const onReorder = vi.fn();
    render(
      <DataTable
        columnDefs={columns}
        features={{ pagination: false, reordering: { onReorder } }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    const actionButtons = screen.getAllByRole("button", { name: "Actions" });
    expect(actionButtons).toHaveLength(3);

    fireEvent.click(actionButtons[0]!);
    expect(screen.queryByText("Move up")).toBeNull();
    fireEvent.click(await screen.findByText("Move down"));
    expect(onReorder).toHaveBeenLastCalledWith([data[1], data[0], data[2]]);

    fireEvent.click(actionButtons[1]!);
    expect(await screen.findByText("Move up")).toBeTruthy();
    expect(screen.getByText("Move down")).toBeTruthy();
  });

  it("reconciles an out-of-range controlled page", async () => {
    const onStateChange = vi.fn();
    render(
      <DataTable
        columnDefs={columns}
        features={{ pagination: { mode: "server", rowCount: 3 } }}
        getRowId={(row) => row.id}
        onStateChange={onStateChange}
        rowData={data}
        state={{ ...state, page: 9, pageSize: 2 }}
      />,
    );

    await waitFor(() =>
      expect(onStateChange).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, pageSize: 2 }),
      ),
    );
  });

  it("includes utility column widths", () => {
    expect(getDataTableWidth(normalizeDataTableColumns(columns), 3)).toBe(536);
  });

  it("runs group actions without collapsing the group", async () => {
    const onClick = vi.fn();
    render(
      <DataTable
        columnDefs={columns}
        features={{
          grouping: {
            initial: ["name"],
            fields: [
              {
                id: "name",
                label: "Name",
                getGroupId: (row) => row.name,
                actionsLabel: "Group actions",
                actions: [{ name: "Edit group", onClick }],
              },
            ],
          },
        }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );

    const group = await screen.findByRole("button", { name: /Alpha/ });
    fireEvent.click(
      within(group.closest("tr")!).getByRole("button", {
        name: "Group actions",
      }),
    );
    expect(group.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Edit group" }),
    );
    expect(onClick).toHaveBeenCalledWith("Alpha");
    expect(group.getAttribute("aria-expanded")).toBe("true");
  });

  it("exposes group expansion and expandable icon overflow", async () => {
    const { rerender } = render(
      <DataTable
        columnDefs={columns}
        features={{
          grouping: {
            initial: ["name"],
            fields: [
              { id: "name", label: "Name", getGroupId: (row) => row.name },
            ],
          },
        }}
        getRowId={(row) => row.id}
        rowData={data}
      />,
    );
    const groupButton = screen.getByRole("button", { name: /Alpha/ });
    expect(groupButton.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(groupButton.closest("tr")!);
    expect(groupButton.getAttribute("aria-expanded")).toBe("false");

    rerender(
      <DataTableListSummary
        emptyLabel="Empty"
        items={["Alpha", "Beta", "Gamma", "Delta"]}
        display="icon"
      />,
    );
    expect(screen.getByText("+1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "View all items" }));
    expect(await screen.findByText("Delta")).toBeTruthy();
  });

  it("builds stable rows and calculated values", () => {
    const resolvedColumns = normalizeDataTableColumns([
      ...columns,
      {
        colId: "label",
        headerName: "Label",
        valueGetter: ({ data }) => `${data.name}:${data.score}`,
      },
    ]);
    const rows = buildDataTableRows(data, resolvedColumns, (row) => row.id);

    expect(rows.map((row) => row.id)).toEqual(["one", "two", "three"]);
    expect(rows[0]?.values.get("label")).toBe("Alpha:30");
  });

  it("filters, stably sorts, and paginates rows", () => {
    const resolvedColumns = normalizeDataTableColumns(columns);
    const rows = buildDataTableRows(data, resolvedColumns, (row) => row.id);
    const filtered = filterDataTableRows(rows, resolvedColumns, "a");
    const sorted = sortDataTableRows(filtered, resolvedColumns, [
      { id: "score", direction: "asc" },
    ]);
    const page = paginateDataTableRows(sorted, {
      page: 1,
      pageSize: 2,
    });

    expect(sorted.map((row) => row.id)).toEqual(["two", "three", "one"]);
    expect(page.map((row) => row.id)).toEqual(["one"]);
  });

  it("clamps an invalid client page to the last page", () => {
    const resolvedColumns = normalizeDataTableColumns(columns);
    const rows = buildDataTableRows(data, resolvedColumns, (row) => row.id);

    expect(
      paginateDataTableRows(rows, { page: 4, pageSize: 2 }).map(
        (row) => row.id,
      ),
    ).toEqual(["three"]);
  });

  it("reorders the complete underlying data by stable row IDs", () => {
    const resolvedColumns = normalizeDataTableColumns(columns);
    const rows = buildDataTableRows(data, resolvedColumns, (row) => row.id);

    expect(
      reorderDataTableRows(rows, "three", "one").map((row) => row.id),
    ).toEqual(["three", "one", "two"]);
  });

  it("uses all grouped rows and honors row selectability", () => {
    const resolvedColumns = normalizeDataTableColumns(columns);
    const rows = buildDataTableRows(data, resolvedColumns, (row) => row.id);
    const model: DataTableModel<Row> = {
      columns: resolvedColumns,
      visibleColumns: resolvedColumns,
      rows,
      filteredRows: rows,
      sortedRows: rows,
      pageRows: rows.slice(0, 2),
      pageCount: 2,
      totalRows: rows.length,
    };

    expect(
      getDataTableSelectableRows(model, true, (row) => row.id !== "two").map(
        (row) => row.id,
      ),
    ).toEqual(["one", "three"]);
    expect(
      getDataTableSelectableRows(model, false).map((row) => row.id),
    ).toEqual(["one", "two"]);
  });

  it("rejects duplicate column and row IDs", () => {
    expect(() =>
      normalizeDataTableColumns([
        { colId: "same", headerName: "One" },
        { colId: "same", headerName: "Two" },
      ]),
    ).toThrow("DataTable column IDs must be unique");

    const resolvedColumns = normalizeDataTableColumns(columns);
    expect(() =>
      buildDataTableRows(data, resolvedColumns, () => "same"),
    ).toThrow("DataTable row IDs must be unique");
  });
});
