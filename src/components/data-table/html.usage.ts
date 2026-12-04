import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { DataTable } from "@krak-stack/registry/data-table/html";
import { CircleCheck } from "@krak-stack/registry/lucide-effect";

const Message = UiSchema.TaggedEnum({
  Selected: { ids: Schema.Array(Schema.String) },
  EnabledChanged: { enabled: Schema.Boolean },
  Archived: {},
}).annotate({ identifier: "WorkspaceTableMessage" });

export const WorkspaceTable = Html.component({
  name: "WorkspaceTable",
  model: Schema.Struct({
    selected: Schema.Array(Schema.String),
    enabled: Schema.Boolean,
    archived: Schema.Boolean,
  }).annotate({ identifier: "WorkspaceTableModel" }),
  message: Message,
}).make({
  init: () => ({ selected: [], enabled: true, archived: false }),
  update: {
    Selected: ($, { ids }) => $.evolve({ selected: ids }),
    EnabledChanged: ($, { enabled }) => $.evolve({ enabled }),
    Archived: ($) => $.evolve({ archived: true, selected: [] }),
  },
  view: (h, model) =>
    DataTable(h, {
      props: {
        label: "Workspaces",
        features: { pagination: { mode: "client" } },
        columnDefs: [
          { id: "name", headerName: "Name", type: "text" },
          {
            id: "status",
            headerName: "Status",
            type: "text",
            display: "badge",
            typeOptions: {
              options: [
                {
                  value: "ready",
                  label: "Ready",
                  variant: "success",
                  icon: CircleCheck,
                },
              ],
            },
          },
          {
            id: "active",
            headerName: "Active",
            type: "boolean",
            editable: true,
          },
        ],
        rowData: model.archived
          ? []
          : [
              {
                id: "workspace-1",
                label: "Marketing",
                cells: {
                  name: "Marketing",
                  active: model.enabled,
                  status: "ready",
                },
                primaryActionId: "toggle",
                actions: [
                  { id: "toggle", name: "Toggle status" },
                  { id: "archive", name: "Archive", variant: "destructive" },
                ],
              },
            ],
        selection: {
          selectedRowIds: model.selected,
          bulkActions: [
            { id: "archive", name: "Archive selected", variant: "destructive" },
          ],
        },
      },
      onEmit: {
        RowActivated: () => undefined,
        ItemActionRequested: () => undefined,
        RefreshRequested: () => undefined,
        ExportRequested: () => undefined,
        GroupActionRequested: () => undefined,
        GroupMoveRequested: () => undefined,
        RowsReordered: () => undefined,
        StateChanged: () => undefined,
        SortChanged: () => undefined, // Omit `sort` to use local sorting.
        SelectionChanged: ({ selectedRowIds }) =>
          Message.Selected({ ids: selectedRowIds }),
        CellEditRequested: ({ edit }) =>
          edit._tag === "SetBoolean"
            ? Message.EnabledChanged({ enabled: edit.value })
            : undefined,
        RowActionRequested: ({ actionId }) =>
          actionId === "toggle"
            ? Message.EnabledChanged({ enabled: !model.enabled })
            : actionId === "archive"
              ? Message.Archived()
              : undefined,
        BulkActionRequested: ({ actionId }) =>
          actionId === "archive" ? Message.Archived() : undefined,
      },
    }),
});
