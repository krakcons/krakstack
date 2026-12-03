import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { DataTable, DataTableEdit, DataTableEvents } from "./html";
import { Preview } from "./html.preview";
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
    "sorts locally with an accessible sort indicator and emits the selected order",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(DataTable, props);
        yield* play.click(button("Project"));
        yield* play.click(item("Ascending"));
        yield* play
          .expect(
            HtmlLocator.role("columnheader", { name: "Project (Ascending)" }),
          )
          .toHaveAttribute("aria-sort", "ascending");
        expect(play.root.emitted).toContainEqual(
          DataTableEvents.SortChanged({
            sort: [{ id: "name", direction: "asc" }],
          }),
        );
        yield* play.click(button("Project (Ascending)"));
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
      yield* play.click(button("Project (Descending)"));
      yield* play.click(item("Ascending"));
      expect(play.root.emitted).toContainEqual(
        DataTableEvents.SortChanged({
          sort: [{ id: "name", direction: "asc" }],
        }),
      );
      yield* play
        .expect(
          HtmlLocator.role("columnheader", { name: "Project (Descending)" }),
        )
        .toHaveAttribute("aria-sort", "descending");
    }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "applies list edits and row and bulk actions in the shared interactive preview",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Preview, {});
        yield* play.click(button("Add item... Members: Registry"));
        yield* play.click(item("Grace"));
        yield* play.expect(button("Remove: Grace — Registry")).toExist();
        yield* play.click(button("Remove: Grace — Registry"));
        yield* play.expect(button("Remove: Grace — Registry")).toBeAbsent();
        yield* play.click(button("Actions: Forms"));
        yield* play.click(item("Archive"));
        yield* play.expect(checkbox("Select row: Forms")).toBeAbsent();
        yield* play.click(checkbox("Select row: Registry"));
        yield* play.click(button("Actions (Selected: 1)"));
        yield* play.click(item("Archive selected"));
        yield* play.expect(checkbox("Select row: Registry")).toBeAbsent();
        yield* play.expect(checkbox("Select row: Documentation")).toExist();
      }).pipe(Effect.provide(TestHost.layer())),
  );
});
