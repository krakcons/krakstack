// @vitest-environment jsdom
import { HtmlLocator, HtmlScene, Ssr } from "effect/ui/html/testing";
import { Locator, Story, TestHost } from "effect/ui/testing";
import { expect, makeMethods, test } from "@effect/vitest";
import { Effect } from "effect";
import { DataTable } from "./index.html.ts";
import {
  DataTableEvents,
  DataTableMessage,
  type DataTableProps,
  getDataTablePage,
  getDataTableGroups,
  serializeDataTableExport,
} from "./index.ts";

const props = {
  columns: [
    { id: "name", label: "Name", sortable: true },
    { id: "score", label: "Score", sortable: true },
  ],
  rows: [
    { id: "ada", cells: { name: "Ada", score: 10 } },
    { id: "grace", cells: { name: "Grace", score: 2 } },
    { id: "katherine", cells: { name: "Katherine", score: null } },
  ],
  actions: [{ id: "edit", label: "Edit" }],
  locale: "en",
  pageSize: 2,
  labels: {
    caption: "Evaluations",
    search: "Search evaluations",
    empty: "No results",
    actions: "Actions",
    pagination: "Pagination",
    previous: "Previous",
    next: "Next",
  },
} satisfies DataTableProps;

const kitchenSink = {
  ...props,
  columns: [...props.columns, { id: "status", label: "Status" }],
  rows: props.rows.map((row) => ({
    ...row,
    cells: { ...row.cells, status: row.id === "grace" ? "Shipped" : "Review" },
    members: ["ada"],
    hiddenActions: row.id === "grace" ? ["archive"] : [],
  })),
  features: {
    selection: true,
    reordering: true,
    bulkActions: [{ id: "archive", label: "Archive" }],
    groups: [
      {
        id: "status",
        movable: true,
        values: ["Review", "Shipped", "Backlog"].map((id) => ({
          id,
          label: id,
        })),
      },
    ],
    initialGroups: ["status"],
    members: [
      { id: "ada", label: "Ada" },
      { id: "grace", label: "Grace" },
    ],
    exportName: "projects",
    gallery: { title: "name", description: "status", tags: ["status"] },
    controls: {},
  },
} satisfies DataTableProps;

const it = makeMethods(test);

it.effect(
  "groups rows, keeps empty groups and requests valid cross-group moves",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(DataTable, kitchenSink);
      const groups = getDataTableGroups(
        kitchenSink,
        story.model,
        getDataTablePage(kitchenSink, story.model).rows,
      );
      expect(groups.map(({ label, rows }) => [label, rows.length])).toEqual([
        ["Review", 1],
        ["Shipped", 1],
        ["Backlog", 0],
      ]);
      const request = { rowId: "ada", columnId: "status", value: "Backlog" };
      story
        .send(DataTableMessage.DroppedInGroup(request))
        .emitted(DataTableEvents.MovedToGroup(request));
      story.send(
        DataTableMessage.DroppedRow({ rowId: "ada", targetId: "grace" }),
      );
      expect(story.model.order).toEqual([]);
      story
        .send(
          DataTableMessage.DroppedRow({ rowId: "ada", targetId: "katherine" }),
        )
        .emitted(
          DataTableEvents.ReorderedRows({
            rowIds: ["grace", "katherine", "ada"],
          }),
        );
    }),
);

it.effect(
  "selects a page and excludes shipped projects from an archive action",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(DataTable, kitchenSink);
      story.send(DataTableMessage.ToggledPage());
      expect(story.model.selected).toEqual(["ada", "grace"]);
      story
        .send(DataTableMessage.ClickedBulkAction({ actionId: "archive" }))
        .emitted(
          DataTableEvents.RequestedBulkAction({
            actionId: "archive",
            rowIds: ["ada"],
          }),
        );
      story.send(DataTableMessage.ToggledPage());
      expect(story.model.selected).toEqual([]);
    }),
);

it.effect(
  "exports visible columns over all filtered pages and preserves member edits",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(DataTable, kitchenSink);
      story
        .send(
          DataTableMessage.MovedMember({
            rowId: "ada",
            memberId: "grace",
            added: true,
          }),
        )
        .send(
          DataTableMessage.MovedMember({
            rowId: "ada",
            memberId: "ada",
            added: false,
          }),
        )
        .send(DataTableMessage.ToggledColumn({ columnId: "score" }));
      expect(
        getDataTablePage(kitchenSink, story.model).rows[0]?.members,
      ).toEqual(["grace"]);
      expect(
        serializeDataTableExport(kitchenSink, story.model, "json"),
      ).toContain('"name": "Katherine"');
      story.send(
        DataTableMessage.UpdatedFilter({ columnId: "status", value: "review" }),
      );
      const content =
        '"Name","Status"\r\n"Ada","Review"\r\n"Katherine","Review"\r\n';
      story.send(DataTableMessage.ClickedExport({ format: "csv" })).emitted(
        DataTableEvents.RequestedExport({
          format: "csv",
          name: "projects",
          content,
        }),
      );
    }),
);

it.effect("bounds paging and resets the page on search and sort", () =>
  Effect.gen(function* () {
    const story = yield* Story.make(DataTable, props);
    const page = () => getDataTablePage(props, story.model);

    story.send(DataTableMessage.ClickedPreviousPage());
    expect(page().page).toBe(0);
    story
      .send(DataTableMessage.ClickedNextPage())
      .send(DataTableMessage.ClickedNextPage());
    expect(page().rows.map(({ id }) => id)).toEqual(["katherine"]);

    story.send(DataTableMessage.ClickedSort({ columnId: "score" }));
    expect(page().rows.map(({ id }) => id)).toEqual(["grace", "ada"]);
    story.send(DataTableMessage.ClickedSort({ columnId: "score" }));
    expect(page().rows.map(({ id }) => id)).toEqual(["ada", "grace"]);

    story
      .send(DataTableMessage.ClickedNextPage())
      .send(DataTableMessage.UpdatedSearch({ value: "  GRACE " }));
    expect(page().page).toBe(0);
    expect(page().rows.map(({ id }) => id)).toEqual(["grace"]);
  }),
);

it.effect("emits only actions that refer to a known row and action", () =>
  Effect.gen(function* () {
    const story = yield* Story.make(DataTable, props);
    const action = { rowId: "ada", actionId: "edit" };
    story
      .send(DataTableMessage.ClickedRowAction({ ...action, rowId: "unknown" }))
      .send(
        DataTableMessage.ClickedRowAction({ ...action, actionId: "unknown" }),
      )
      .send(DataTableMessage.ClickedRowAction(action))
      .emitted(DataTableEvents.RequestedRowAction(action));
  }),
);

it.effect("wires the kit search input and row buttons to the table", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(DataTable, props);
    scene
      .type(
        HtmlLocator.role("searchbox", { name: props.labels.search }),
        "Grace",
      )
      .expect(Locator.text("Ada"))
      .toBeAbsent()
      .click(HtmlLocator.role("button", { name: "Edit" }))
      .emitted(
        DataTableEvents.RequestedRowAction({
          rowId: "grace",
          actionId: "edit",
        }),
      )
      .type(
        HtmlLocator.role("searchbox", { name: props.labels.search }),
        "nothing",
      )
      .expect(Locator.text(props.labels.empty))
      .toExist();
  }),
);

it.effect(
  "renders the initial page on the server and adopts it on hydration",
  () =>
    Effect.gen(function* () {
      const result = yield* Ssr.ssr(DataTable, props);
      expect(result.html).toContain("Ada");
      expect(result.html).toContain("Grace");
      expect(result.html).not.toContain("Katherine");
      expect(result.adopted).toContain("/DataTable");
    }).pipe(Effect.provide(TestHost.layer())),
);

it.effect("server-renders and adopts only the initial VirtualList window", () =>
  Effect.gen(function* () {
    const rows = Array.from({ length: 150 }, (_, i) => ({
      id: String(i),
      cells: { name: `Project ${i + 1}`, score: i },
    }));
    const result = yield* Ssr.ssr(DataTable, { ...props, rows, pageSize: 150 });
    expect(result.html).toContain(">Project 1<");
    expect(result.html).not.toContain(">Project 150<");
    expect(result.html).toContain('aria-rowcount="151"');
    expect(result.adopted.some((path) => path.includes("/VirtualList["))).toBe(
      true,
    );
  }).pipe(Effect.provide(TestHost.layer())),
);
