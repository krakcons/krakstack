import { describe, expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { TestClock } from "effect/testing";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { Locator, TestHost } from "effect/ui/testing";
import { Search } from "@/lib/lucide-effect";
import { DataTable, DataTableEdit, DataTableEvents } from "./html";
import { DataTableMessage } from "./index";
import { Preview } from "./html/preview";
import type { DataTableProps } from "./schema";

const props: DataTableProps = {
  label: "Projects",
  columnDefs: [
    { id: "name", headerName: "Project", type: "text" },
    { id: "active", headerName: "Active", type: "boolean", editable: true },
  ],
  rowData: [
    { id: "beta", label: "Beta", cells: { name: "Beta", active: false } },
    {
      id: "alpha",
      label: "Alpha",
      cells: { name: "Alpha", active: true },
      selectable: false,
      disabledColumnIds: ["active"],
    },
  ],
  selection: {
    selectedRowIds: ["off-page"],
    bulkActions: [{ id: "archive", name: "Archive selected" }],
  },
};

const button = (name: string) => HtmlLocator.role("button", { name });
const checkbox = (name: string) => HtmlLocator.role("checkbox", { name });
const item = (name: string) => HtmlLocator.role("menuitem", { name });

describe("DataTable HTML", () => {
  it.effect(
    "renders configured icons in list badges without changing unconfigured labels",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          label: "Categories",
          columnDefs: [
            {
              id: "categories",
              headerName: "Categories",
              type: "list",
              display: "badge",
              typeOptions: {
                options: [{
                  value: "software",
                  icon: (h) => Search(h).attr("data-icon", "software"),
                }],
              },
            },
          ],
          rowData: [
            {
              id: "charge",
              label: "Charge",
              cells: {
                categories: [
                  { value: "software", label: "Software" },
                  { value: "subscription", label: "Subscription" },
                ],
              },
            },
          ],
        });
        const summary = HtmlLocator.role("cell");
        yield* play.expect(summary).toHaveText(/Software.*Subscription/);
        yield* play
          .expect(Locator.inside(summary, Locator.attr("data-icon", "software")))
          .toExist();
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect("renders URL cells without changing search or activating their row", () =>
    Effect.gen(function* () {
      const url = "https://example.com/statements";
      const UrlCell = Html.component({
        name: "UrlCell",
        props: Schema.Struct({ url: Schema.String, account: Schema.String }),
        model: Schema.Null,
        message: Schema.Never,
      }).make({
        init: () => null,
        update: {},
        view: (h) => h.a.attrs({ href: h.props.url, target: "_blank", rel: "noopener noreferrer" })
          .children(`Open ${h.props.account}`),
      });
      const play = yield* HtmlPlay.make(DataTable, {
        label: "Accounts",
        rowActivation: true,
        columnDefs: [
          { id: "name", headerName: "Name", type: "text" },
          {
            id: "url",
            headerName: "URL",
            type: "text",
            cellRenderer: (h, { value, row }) => typeof value === "string"
              ? UrlCell(h, { key: row.id, props: { url: value, account: row.label } })
              : undefined,
          },
        ],
        rowData: [
          { id: "bank", label: "Bank", cells: { name: "Bank", url } },
          { id: "cash", label: "Cash", cells: { name: "Cash", url: null } },
        ],
      });
      const link = HtmlLocator.role("link", { name: "Open Bank" });
      yield* play.expect(link).toHaveAttribute("href", url);
      yield* play.expect(HtmlLocator.role("cell", { name: "—" })).toExist();
      yield* play.click(link);
      yield* play.expectIgnored();
      expect(play.root.emitted).not.toContainEqual(DataTableEvents.RowActivated({ rowId: "bank" }));
      yield* play.click(HtmlLocator.role("cell", { name: "Bank" }));
      expect(play.root.emitted).toContainEqual(DataTableEvents.RowActivated({ rowId: "bank" }));
      yield* play.type(HtmlLocator.role("searchbox", { name: "Search" }), "example.com");
      yield* TestClock.adjust("250 millis");
      yield* play.expect(link).toExist();
      yield* play.expect(HtmlLocator.role("cell", { name: "Cash" })).toBeAbsent();
    }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "routes an empty-state action to the component that supplied it",
    () =>
      Effect.gen(function* () {
        const Message = UiSchema.TaggedEnum({ Add: {} });
        const Host = Html.component({
          name: "DataTableEmptyActionTest",
          model: Schema.Boolean,
          message: Message,
        }).make({
          init: () => false,
          update: () => true,
          view: (h, added) =>
            DataTable(h, {
              props: {
                ...props,
                rowData: added ? props.rowData : [],
                status: { emptyIcon: null, showEmptyContent: true },
              },
              slots: {
                emptyContent: h.button
                  .attr("type", "button")
                  .on("click", Message.Add())
                  .children("Add project"),
              },
            }),
        });
        const play = yield* HtmlPlay.make(Host, {});
        yield* play.click(button("Add project"));
        yield* play.expect(button("Add project")).toBeAbsent();
        yield* play
          .expect(HtmlLocator.role("cell", { name: "Beta" }))
          .toExist();
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "sends bulk actions only for selected rows supplied to the table",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          features: { pagination: { mode: "server", rowCount: 200 } },
          selection: {
            ...props.selection,
            selectedRowIds: ["off-page", "beta", "beta"],
          },
        });
        yield* play.click(item("Selected 1"));
        yield* play.click(item("Archive selected"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.BulkActionRequested({
            actionId: "archive",
            rowIds: ["beta"],
          }),
        );
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "activates the row without treating its checkboxes as activation",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          rowActivation: true,
          columnDefs: [
            ...props.columnDefs,
            {
              id: "status",
              headerName: "Status",
              type: "boolean",
            },
          ],
          rowData: props.rowData.map((row) => ({
            ...row,
            cells: { ...row.cells, status: row.id === "beta" },
          })),
        });
        yield* play.click(checkbox("Select row: Beta"));
        expect(play.root.emitted).not.toContainEqual(
          DataTableEvents.RowActivated({ rowId: "beta" }),
        );
        yield* play.click(checkbox("Active: Beta"));
        expect(play.root.emitted).not.toContainEqual(
          DataTableEvents.RowActivated({ rowId: "beta" }),
        );
        const status = checkbox("Status: Beta");
        yield* play.expect(status).toHaveAttribute("aria-checked", "true");
        yield* play.expect(status).toHaveAttribute("aria-readonly", "true");
        yield* play.click(status);
        yield* play.keydown(status, " ");
        yield* play.expectIgnored();
        expect(
          play.root.emitted.some(({ _tag }) => _tag === "RowActivated"),
        ).toBe(false);
        const row = HtmlLocator.role("row", { name: /Beta.*Status: Beta/ });
        yield* play.expect(button("Beta")).toBeAbsent();
        yield* play.expect(row).toHaveAttribute("tabindex", "0");
        yield* play.click(HtmlLocator.role("cell", { name: /^Beta$/ }));
        yield* play.click(row);
        expect(
          play.root.emitted.filter(({ _tag }) => _tag === "RowActivated"),
        ).toEqual([
          DataTableEvents.RowActivated({ rowId: "beta" }),
          DataTableEvents.RowActivated({ rowId: "beta" }),
        ]);
        yield* play.keydown(row, "Enter");
        yield* play.keydown(row, " ");
        expect(
          play.root.emitted.filter(({ _tag }) => _tag === "RowActivated"),
        ).toHaveLength(4);
      }).pipe(Effect.provide(TestHost.layer())),
  );
  it.effect(
    "suppresses custom exports while the host is busy and reports failures",
    () =>
      Effect.gen(function* () {
        const custom = { id: "download", name: "Download all" };
        const busy = yield* HtmlPlay.make(DataTable, {
          ...props,
          features: {
            export: {
              baseName: "projects",
              builtIn: false,
              actions: [custom],
              pending: true,
            },
          },
        });
        yield* busy.expect(button("Export")).toBeDisabled();
        yield* busy.expect(button("Export")).toHaveAttribute("aria-busy", "true");
        const failed = yield* HtmlPlay.make(DataTable, {
          ...props,
          rowData: [],
          features: {
            export: {
              baseName: "projects",
              builtIn: false,
              actions: [custom],
              failed: true,
            },
          },
        });
        yield* failed.expect(HtmlLocator.role("alert")).toExist();
        yield* failed.click(button("Export"));
        yield* failed.click(item("Download all"));
        expect(failed.root.emitted).toContainEqual(
          DataTableEvents.ExportRequested({ actionId: custom.id }),
        );
      }).pipe(Effect.provide(TestHost.layer())),
  );
  it.effect("searches formatted numeric values as well as raw values", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(DataTable, {
        ...props,
        columnDefs: [
          {
            id: "amount",
            headerName: "Amount",
            type: "number",
            typeOptions: { style: "currency", currency: "USD" },
          },
        ],
        rowData: [
          { id: "a", label: "A", cells: { amount: 50 } },
          { id: "b", label: "B", cells: { amount: 25 } },
        ],
      });
      const results = play.expect(HtmlLocator.role("status"));
      yield* results.toHaveText("2 results");
      yield* play.expect(button("Go to next page")).toBeAbsent();
      const search = HtmlLocator.role("searchbox", { name: "Search" });
      yield* play.expect(search).toHaveAttribute("type", "text");
      yield* play.type(search, "$50.00");
      yield* TestClock.adjust("250 millis");
      yield* play
        .expect(HtmlLocator.role("cell", { name: "$50.00" }))
        .toExist();
      yield* play.expect(checkbox("Select row: B")).toBeAbsent();
      yield* results.toHaveText("1 results");
      yield* play.click(button("Clear search"));
      yield* play.expect(button("Clear search")).toBeAbsent();
      yield* play.expect(checkbox("Select row: B")).toExist();
    }).pipe(Effect.provide(TestHost.layer())),
  );
  it.effect("shows selected results without pagination and excludes filtered-out selections", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(DataTable, {
        ...props,
        features: { search: true, pagination: false },
        selection: { selectedRowIds: ["alpha", "beta"] },
      });
      const results = play.expect(HtmlLocator.role("status"));
      yield* results.toHaveText(/2 results.*2 of 2/);
      yield* play.type(HtmlLocator.role("searchbox", { name: "Search" }), "Beta");
      yield* TestClock.adjust("250 millis");
      yield* results.toHaveText(/1 results.*1 of 1/);
    }).pipe(Effect.provide(TestHost.layer())),
  );
  it.effect(
    "sorts a combined column by a namespaced field without rendering an extra column",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          columnDefs: [
            {
              id: "name",
              headerName: "Project",
              type: "text",
              fields: [{ id: "code", headerName: "Code", type: "number" }],
            },
          ],
          rowData: props.rowData.map((row, i) => ({
            ...row,
            cells: { ...row.cells, "name.code": 2 - i },
          })),
        });
        yield* play.click(button("Project"));
        yield* play.keydown(item("Project / Code"), "ArrowRight");
        yield* play.click(item("Ascending"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.SortChanged({
            sort: [{ id: "name.code", direction: "asc" }],
          }),
        );
        yield* play
          .expect(HtmlLocator.role("columnheader", { name: "Code" }))
          .toBeAbsent();
      }).pipe(Effect.provide(TestHost.layer())),
  );
  it.effect("sorts from a keyboard-opened column submenu", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(DataTable, props);
      yield* play.click(button("View"));
      yield* play.keydown(item("Project"), "ArrowRight");
      const ascending = item("Ascending");
      yield* play.click(ascending);
      expect(play.root.emitted).toContainEqual(
        DataTableEvents.SortChanged({
          sort: [{ id: "name", direction: "asc" }],
        }),
      );
    }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect("resets view settings and filters independently from the toolbar", () =>
    Effect.gen(function* () {
      const filters = [
        {
          id: "name",
          kind: "text" as const,
          operator: "equals" as const,
          value: "Alpha",
        },
      ];
      const play = yield* HtmlPlay.make(DataTable, {
        ...props,
        initialState: {
          filters,
          sort: [{ id: "name", direction: "asc" }],
          columnVisibility: { active: false },
        },
      });
      const viewTrigger = button("View");
      const filterTrigger = button("Filters");
      const reset = item("Reset");
      const activeHeader = HtmlLocator.role("columnheader", { name: "Active" });
      yield* play.expect(activeHeader).toBeAbsent();
      yield* play.click(viewTrigger);
      yield* play.click(reset);
      yield* play.expect(activeHeader).toExist();
      yield* play
        .expect(viewTrigger)
        .toHaveAttribute("aria-description", false);
      const stateChanges = play.root.emitted.filter(
        (event) => event._tag === "StateChanged",
      );
      expect(stateChanges.at(-1)?.state).toMatchObject({
        filters,
        sort: undefined,
      });
      yield* play.click(filterTrigger);
      yield* play.click(reset);
      yield* play
        .expect(filterTrigger)
        .toHaveAttribute("aria-description", false);
      expect(
        play.root.emitted
          .filter((event) => event._tag === "StateChanged")
          .at(-1)?.state.filters,
      ).toBeUndefined();
      yield* play.click(filterTrigger);
      yield* play.expect(reset).toHaveAttribute("aria-disabled", "true");
    }).pipe(Effect.provide(TestHost.layer())),
  );
  it.effect(
    "sorts locally with an accessible sort indicator and emits the selected order",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, props);
        yield* play.click(button("Project"));
        yield* play.click(item("Ascending"));
        yield* play
          .expect(HtmlLocator.role("columnheader", { name: "Project" }))
          .toHaveAttribute("aria-sort", "ascending");
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.SortChanged({
            sort: [{ id: "name", direction: "asc" }],
          }),
        );
        yield* play.click(button("Project"));
        yield* play.click(item("Clear sorting"));
        yield* play
          .expect(HtmlLocator.role("columnheader", { name: "Project" }))
          .toHaveAttribute("aria-sort", false);
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "emits controlled selection and cell edits without mutating the supplied rows",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, props);
        yield* play.expect(checkbox("Select row: Alpha")).toBeDisabled();
        yield* play.click(checkbox("Select all rows on this page"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.SelectionChanged({
            selectedRowIds: ["off-page", "beta"],
          }),
        );
        yield* play
          .expect(checkbox("Select row: Beta"))
          .toHaveAttribute("aria-checked", "false");
        yield* play.click(checkbox("Active: Beta"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.CellEditRequested({
            rowId: "beta",
            columnId: "active",
            edit: DataTableEdit.SetBoolean({ value: true }),
          }),
        );
        yield* play
          .expect(checkbox("Active: Beta"))
          .toHaveAttribute("aria-checked", "false");
        yield* play
          .expect(checkbox("Active: Alpha"))
          .toHaveAttribute("aria-readonly", "true");
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect("requests a new sort without replacing host-owned sorting", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(DataTable, {
        ...props,
        sort: [{ id: "name", direction: "desc" }],
        sortMode: "server",
      });
      yield* play.click(button("Project"));
      yield* play.click(item("Ascending"));
      expect(play.root.emitted).toContainEqual(
        DataTableEvents.SortChanged({
          sort: [{ id: "name", direction: "asc" }],
        }),
      );
      yield* play
        .expect(HtmlLocator.role("columnheader", { name: "Project" }))
        .toHaveAttribute("aria-sort", "descending");
    }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "sorts and searches before paging and selects only visible rows",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          search: true,
          pagination: { pageSizes: [1, 2] },
          rowData: [
            ...props.rowData,
            { id: "gamma", label: "Gamma", cells: { name: "Gamma" } },
          ],
        });
        yield* play.click(button("Project"));
        yield* play.click(item("Ascending"));
        yield* play.expect(checkbox("Select row: Alpha")).toExist();
        yield* play.expect(checkbox("Select row: Beta")).toBeAbsent();
        yield* play.click(button("Go to next page"));
        yield* play.click(checkbox("Select all rows on this page"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.SelectionChanged({
            selectedRowIds: ["off-page", "beta"],
          }),
        );
        yield* play.type(
          HtmlLocator.role("searchbox", { name: "Search" }),
          "gam",
        );
        yield* TestClock.adjust("250 millis");
        yield* play.expect(checkbox("Select row: Gamma")).toExist();
        yield* play.expect(checkbox("Select row: Beta")).toBeAbsent();
        yield* play.expect(button("Go to next page")).toBeDisabled();
        yield* play.click(checkbox("Select all rows on this page"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.SelectionChanged({
            selectedRowIds: ["off-page", "gamma"],
          }),
        );
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "activates the primary action without intercepting cell edits",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          rowData: props.rowData.map((row) => ({
            ...row,
            primaryActionId: "edit",
            actions: [
              { id: "edit", name: "Edit", disabled: row.id === "alpha" },
            ],
          })),
        });
        const event = DataTableEvents.RowActionRequested({
          rowId: "beta",
          actionId: "edit",
        });
        yield* play.click(checkbox("Active: Beta"));
        expect(play.root.emitted).not.toContainEqual(event);
        yield* play.click(HtmlLocator.role("cell", { name: "Beta" }));
        yield* play.click(button("Edit: Beta"));
        expect(
          play.root.emitted.filter(
            (event) => event._tag === "RowActionRequested",
          ),
        ).toEqual([event, event]);
        yield* play.expect(button("Edit: Alpha")).toBeAbsent();
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "combines column filters and resets pagination when a filter is applied",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          columnFilters: true,
          pagination: { pageSizes: [1] },
        });
        yield* play.click(button("Go to next page"));
        yield* play.click(button("Filters"));
        yield* play
          .expect(item("Project"))
          .toHaveAttribute("aria-description", false);
        yield* play.keydown(item("Project"), "ArrowRight");
        yield* play.click(HtmlLocator.role("combobox", { name: "Operator" }));
        yield* play.click(HtmlLocator.role("option", { name: "Starts with" }));
        yield* play.type(HtmlLocator.role("textbox", { name: "Value" }), "Be");
        yield* play.click(button("Apply filter"));
        yield* play.expect(checkbox("Select row: Beta")).toExist();
        yield* play.expect(button("Go to previous page")).toBeDisabled();
        yield* play
          .expect(button("Filters"))
          .toHaveAttribute("aria-description", "Filters active");
        yield* play
          .expect(item("Project"))
          .toHaveAttribute("aria-description", "Filter applied");
        yield* play.keydown(item("Active"), "ArrowRight");
        const active = HtmlLocator.role("menuitemradio", { name: "True" });
        yield* play.keydown(active, "Enter");
        yield* play.expect(active).toHaveAttribute("aria-checked", "true");
        yield* play.expect(checkbox("Select row: Beta")).toBeAbsent();
        yield* play.expect(checkbox("Select row: Alpha")).toBeAbsent();
        yield* play
          .expect(button("Filters"))
          .toHaveAttribute("aria-description", "Filters active");
        yield* play.click(button("Clear all filters"));
        yield* play
          .expect(button("Filters"))
          .toHaveAttribute("aria-description", false);
        yield* play
          .expect(item("Project"))
          .toHaveAttribute("aria-description", false);
        yield* play.expect(checkbox("Select row: Beta")).toExist();
        yield* play.click(button("Go to next page"));
        yield* play.expect(checkbox("Select row: Alpha")).toExist();
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect("validates numeric ranges and matches any selected list item", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(DataTable, {
        ...props,
        columnFilters: true,
        columnDefs: [
          { id: "score", headerName: "Score", type: "number" },
          { id: "members", headerName: "Members", type: "list" },
        ],
        rowData: [
          {
            id: "a",
            label: "A",
            cells: { score: 2, members: [{ value: "ada", label: "Ada" }] },
          },
          {
            id: "b",
            label: "B",
            cells: { score: 4, members: [{ value: "grace", label: "Grace" }] },
          },
          { id: "c", label: "C", cells: { score: 6, members: [] } },
        ],
      });
      yield* play.click(button("Filters"));
      yield* play.keydown(item("Score"), "ArrowRight");
      const minimum = HtmlLocator.role("spinbutton", { name: "Minimum" });
      const maximum = HtmlLocator.role("spinbutton", { name: "Maximum" });
      yield* play.type(minimum, "5");
      yield* play.type(maximum, "2");
      yield* play.click(button("Apply filter"));
      yield* play.expect(HtmlLocator.role("alert")).toExist();
      yield* play.expect(checkbox("Select row: C")).toExist();
      yield* play.type(minimum, "2");
      yield* play.type(maximum, "");
      yield* play.click(button("Apply filter"));
      yield* play.expect(HtmlLocator.role("alert")).toBeAbsent();
      yield* play.keydown(item("Members"), "ArrowRight");
      const ada = HtmlLocator.role("menuitemcheckbox", { name: "Ada" });
      const grace = HtmlLocator.role("menuitemcheckbox", { name: "Grace" });
      yield* play.click(ada);
      yield* play.expect(checkbox("Select row: B")).toBeAbsent();
      yield* play.click(grace);
      yield* play.expect(ada).toHaveAttribute("aria-checked", "true");
      yield* play.expect(grace).toHaveAttribute("aria-checked", "true");
      yield* play.expect(checkbox("Select row: A")).toExist();
      yield* play.expect(checkbox("Select row: B")).toExist();
      yield* play.expect(checkbox("Select row: C")).toBeAbsent();
      yield* play.click(item("Clear filter"));
      yield* play.expect(grace).toHaveAttribute("aria-checked", "false");
      yield* play.expect(checkbox("Select row: C")).toExist();
    }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "hides and restores a column without excluding it from search",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, props);
        yield* play.click(button("Project"));
        yield* play.click(item("Hide column"));
        yield* play
          .expect(HtmlLocator.role("columnheader", { name: "Project" }))
          .toBeAbsent();
        yield* play.type(
          HtmlLocator.role("searchbox", { name: "Search" }),
          "beta",
        );
        yield* TestClock.adjust("250 millis");
        yield* play.expect(checkbox("Select row: Beta")).toExist();
        yield* play.expect(checkbox("Select row: Alpha")).toBeAbsent();
        yield* play.click(button("View"));
        yield* play.click(
          HtmlLocator.role("menuitemcheckbox", { name: "Project" }),
        );
        yield* play
          .expect(HtmlLocator.role("menuitemcheckbox", { name: "Project" }))
          .toHaveAttribute("aria-checked", "true");
        yield* play
          .expect(HtmlLocator.role("columnheader", { name: "Project" }))
          .toExist();
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "requests changes to controlled server query state without filtering the fetched page",
    () =>
      Effect.gen(function* () {
        const state = {
          page: 1,
          pageSize: 2,
          globalFilter: "not present in the returned rows",
          filters: [{ id: "active", kind: "boolean", value: false }] as const,
        };
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          state,
          features: {
            pagination: { mode: "server", rowCount: 10, pageSizes: [2, 5] },
          },
        });
        yield* play.expect(checkbox("Select row: Alpha")).toExist();
        yield* play.expect(checkbox("Select row: Beta")).toExist();
        yield* play.click(button("Go to next page"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.StateChanged({ state: { ...state, page: 2 } }),
        );
        yield* play.type(
          HtmlLocator.role("searchbox", { name: "Search" }),
          "draft",
        );
        yield* TestClock.adjust("250 millis");
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.StateChanged({
            state: { ...state, page: 0, globalFilter: "draft" },
          }),
        );
        yield* play.expect(checkbox("Select row: Alpha")).toExist();
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "requests the last valid server page once when the total shrinks",
    () =>
      Effect.gen(function* () {
        const state = { page: 2, pageSize: 2, globalFilter: "project" };
        const server = {
          ...props,
          state,
          features: { pagination: { mode: "server" as const, rowCount: 5 } },
        };
        const play = yield* HtmlPlay.make(DataTable, server);
        const shrunk = {
          ...server,
          rowData: [],
          features: { pagination: { mode: "server" as const, rowCount: 4 } },
        };
        play.root.setProps(shrunk);
        yield* TestHost.settle;
        play.root.setProps({ ...shrunk, rowData: [...shrunk.rowData] });
        yield* TestHost.settle;
        expect(
          play.root.emitted.filter((event) => event._tag === "StateChanged"),
        ).toEqual([
          DataTableEvents.StateChanged({ state: { ...state, page: 1 } }),
        ]);
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "renders calendar dates without timezone shifts and filters timestamps by UTC day",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          columnDefs: [
            {
              id: "day",
              headerName: "Day",
              type: "date",
              typeOptions: { timeZone: "America/Los_Angeles" },
            },
            { id: "instant", headerName: "Timestamp", type: "dateTime" },
          ],
          rowData: [
            {
              id: "a",
              label: "A",
              cells: {
                day: "2026-12-03",
                instant: "2026-12-02T23:30:00-05:00",
              },
            },
            {
              id: "b",
              label: "B",
              cells: { day: "2026-02-30", instant: "2026-12-04" },
            },
          ],
        });
        yield* play
          .expect(HtmlLocator.role("cell", { name: "Dec 3, 2026" }))
          .toExist();
        yield* play.click(button("Filters"));
        yield* play.keydown(item("Timestamp"), "ArrowRight");
        yield* play.type(HtmlLocator.label("From (UTC)"), "2026-12-03");
        yield* play.type(HtmlLocator.label("To (UTC)"), "2026-12-03");
        yield* play.click(button("Apply filter"));
        yield* play.expect(checkbox("Select row: A")).toExist();
        yield* play.expect(checkbox("Select row: B")).toBeAbsent();
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "moves rows between groups when dropped onto a table row or gallery card",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          rowData: props.rowData.map((row, index) => ({
            ...row,
            groups: { team: [index === 0 ? "one" : "two"] },
          })),
          features: {
            grouping: {
              initial: ["team"],
              fields: [
                {
                  id: "team",
                  label: "Team",
                  movable: true,
                  groups: [
                    { id: "one", label: "Team one" },
                    { id: "two", label: "Team two" },
                  ],
                },
              ],
            },
            gallery: { name: "name" },
            reordering: true,
            pagination: { mode: "client" },
          },
        });
        const dropOnAlpha = (role: "cell" | "heading") => {
          // HtmlPlay simulates the drop, but not dragstart.
          play.root.send(DataTableMessage.DragStarted({ rowId: "beta" }));
          return play.drop(HtmlLocator.role(role, { name: "Alpha" }), {
            data: { "application/x-krakstack-table-row": "beta" },
          });
        };
        const move = DataTableEvents.GroupMoveRequested({
          rowId: "beta",
          fieldId: "team",
          groupId: "two",
        });
        yield* dropOnAlpha("cell");
        expect(play.root.emitted).toContainEqual(move);
        yield* play.expect(button("Go to next page")).toBeAbsent();
        yield* play.click(button("Team one"));
        yield* play.expect(checkbox("Select row: Beta")).toBeAbsent();
        yield* play.click(button("View"));
        yield* play.click(
          HtmlLocator.role("menuitemradio", { name: "Gallery" }),
        );
        yield* play.expect(HtmlLocator.role("table")).toBeAbsent();
        yield* play.click(button("Team one"));
        yield* play.click(checkbox("Select row: Beta"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.SelectionChanged({
            selectedRowIds: ["off-page", "beta"],
          }),
        );
        yield* dropOnAlpha("heading");
        expect(
          play.root.emitted.filter(
            (event) => event._tag === "GroupMoveRequested",
          ),
        ).toEqual([move, move]);
        expect(
          play.root.emitted.some((event) => event._tag === "RowsReordered"),
        ).toBe(false);
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "virtualizes rendered rows without limiting select all to the viewport",
    () =>
      Effect.gen(function* () {
        const rowData = Array.from({ length: 120 }, (_, index) => ({
          id: String(index),
          label: `Project ${index}`,
          cells: { name: `Project ${index}`, active: false },
        }));
        const play = yield* HtmlPlay.make(DataTable, {
          ...props,
          rowData,
          features: { virtualization: { height: 128, overscan: 0 } },
        });
        yield* play.expect(checkbox("Select row: Project 0")).toExist();
        yield* play.expect(checkbox("Select row: Project 119")).toBeAbsent();
        yield* play.click(checkbox("Select all rows on this page"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.SelectionChanged({
            selectedRowIds: ["off-page", ...rowData.map(({ id }) => id)],
          }),
        );
      }).pipe(Effect.provide(TestHost.layer())),
  );

  const listDisplays = [undefined, "badge"] as const;
  it.effect.each(listDisplays)(
    "opens list details with display %s even when every item fits",
    (display) =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          label: "Projects",
          columnDefs: [
            {
              id: "categories",
              headerName: "Categories",
              type: "list",
              ...(display === undefined ? {} : { display }),
            },
          ],
          rowData: [
            {
              id: "signup",
              label: "Signup funnel",
              cells: {
                categories: [
                  { value: "growth", label: "Growth" },
                  { value: "product", label: "Product" },
                ],
              },
            },
          ],
        });
        const trigger = button("View all items: Signup funnel");
        if (display === undefined)
          yield* play.expect(trigger).toHaveText("Growth, Product");
        yield* play.expect(item("Growth")).toBeAbsent();
        yield* play.click(trigger);
        yield* play.expect(item("Growth")).toExist();
        yield* play.expect(item("Product")).toExist();
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "activates a list item directly when its only action is opted in",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, {
          label: "Categories",
          columnDefs: [
            {
              id: "topics",
              headerName: "Topics",
              type: "list",
              directItemAction: true,
              actionsLabel: "Topics",
              itemActions: [{ id: "view", name: "View topic" }],
            },
          ],
          rowData: [
            {
              id: "housing",
              label: "Housing",
              cells: {
                topics: [{ value: "shelters", label: "Emergency shelters" }],
              },
            },
          ],
        });
        yield* play.click(button("Topics: Housing"));
        yield* play.click(item("Emergency shelters"));
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.ItemActionRequested({
            rowId: "housing",
            columnId: "topics",
            itemId: "shelters",
            actionId: "view",
          }),
        );
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "applies list edits and row and bulk actions in the shared interactive preview",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Preview, {});
        yield* play.click(button("Manage members: Registry"));
        yield* play.keydown(item("Add item..."), "ArrowRight");
        yield* play.type(
          HtmlLocator.role("searchbox", { name: "Add item..." }),
          "gr",
        );
        yield* play.expect(item("Hedy")).toBeAbsent();
        yield* play.click(item("Grace"));
        yield* play.keydown(item("Grace"), "ArrowRight");
        yield* play.click(item("Remove"));
        yield* play.expect(item("Grace")).toBeAbsent();
        yield* play.click(button("Actions: Forms"));
        yield* play.click(item("Archive"));
        yield* play.expect(checkbox("Select row: Forms")).toBeAbsent();
        yield* play.click(checkbox("Select row: Registry"));
        yield* play.click(item("Selected 1"));
        yield* play.click(item("Archive selected"));
        yield* play.expect(checkbox("Select row: Registry")).toBeAbsent();
        yield* play.expect(checkbox("Select row: Documentation")).toExist();
      }).pipe(Effect.provide(TestHost.layer())),
  );
});
