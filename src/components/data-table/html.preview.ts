import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { DataTable, DataTableEdit } from "./html";
import {
  PreviewRow,
  archivePreviewRows,
  editPreviewRows,
  previewActions,
  previewColumns,
  previewLabels,
  previewRows,
  projectMembers,
} from "./index.preview";

const Message = UiSchema.TaggedEnum({
  Selected: { ids: Schema.Array(Schema.String) },
  Edited: { id: Schema.String, edit: DataTableEdit },
  Archived: { ids: Schema.Array(Schema.String) },
}).annotate({ identifier: "DataTablePreviewMessage" });

export const Preview = Html.component({
  name: "DataTablePreview",
  model: Schema.Struct({
    rows: Schema.Array(PreviewRow),
    selected: Schema.Array(Schema.String),
  }).annotate({ identifier: "DataTablePreviewModel" }),
  message: Message,
}).make({
  init: () => ({ rows: previewRows, selected: [] }),
  update: {
    Selected: ($, { ids }) => $.evolve({ selected: ids }),
    Edited: ($, { id, edit }) =>
      $.evolve({ rows: (rows) => editPreviewRows(rows, id, edit) }),
    Archived: ($, { ids }) =>
      $.evolve({
        rows: (rows) => archivePreviewRows(rows, ids),
        selected: (selected) => selected.filter((id) => !ids.includes(id)),
      }),
  },
  view: (h, model) => {
    const locale = getLocale();
    const copy = previewLabels(locale);
    const actions = previewActions(copy);
    return h.section
      .class(
        "bg-[var(--surface-strong)] grid min-w-0 gap-3 rounded-xl border p-4",
      )
      .children(
        h.h3.class("font-medium").children(copy.title),
        h.p.class("text-muted-foreground text-sm").children(copy.description),
        DataTable(h, {
          props: {
            label: copy.title,
            locale,
            columnDefs: previewColumns(copy),
            rowData: model.rows.map((row) => ({
              id: row.id,
              label: row.title,
              cells: {
                title: row.title,
                enabled: row.enabled,
                members: projectMembers(row.members),
              },
              actions: [actions.row],
            })),
            selection: {
              selectedRowIds: model.selected,
              bulkActions: [actions.bulk],
            },
          },
          onEmit: {
            SortChanged: () => undefined,
            SelectionChanged: ({ selectedRowIds }) =>
              Message.Selected({ ids: selectedRowIds }),
            CellEditRequested: ({ rowId, edit }) =>
              Message.Edited({ id: rowId, edit }),
            RowActionRequested: ({ rowId }) =>
              Message.Archived({ ids: [rowId] }),
            BulkActionRequested: ({ rowIds }) =>
              Message.Archived({ ids: rowIds }),
          },
        }),
      );
  },
});
