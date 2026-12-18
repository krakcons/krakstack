import { Effect, Schema, Stream } from "effect";
import { Command, Component, Mount, UiSchema } from "effect/ui";
import { Html, HtmlCommand } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import * as m from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import {
  CircleCheck,
  Clock,
  Eye,
  Minus,
} from "@krak-stack/registry/lucide-effect";
import { DataTable, DataTableEdit } from "./.";
import { tableClasses } from "../classes";
import {
  PreviewRow,
  PreviewTableState,
  archivePreviewRows,
  beginPreviewRefresh,
  editPreviewRows,
  isPreviewRefreshPending,
  previewActions,
  previewColumns,
  previewLabels,
  previewPageSizes,
  previewRows,
  previewRefreshDelay,
  projectMembers,
  togglePreviewTableState,
} from "../index.preview";
import {
  exampleMembers,
  getProjectCategories,
  getProjectMembers,
  projectStatusOptions,
  projects,
} from "../projects.preview";
import type { DataTableColumn } from "../schema";
import { DataTableQuerySchema } from "../schema";
import { tablePreviewQuery } from "../query.preview";

const Message = UiSchema.TaggedEnum({
  Selected: { ids: Schema.Array(Schema.String) },
  Edited: { id: Schema.String, edit: DataTableEdit },
  Archived: { ids: Schema.Array(Schema.String) },
}).annotate({ identifier: "DataTablePreviewMessage" });

const statusIcons = {
  Backlog: Minus,
  "In Progress": Clock,
  Review: Eye,
  Shipped: CircleCheck,
};

const CommonPreview = Html.component({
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
    const title = copy.title;
    return h.section
      .attr("aria-label", title)
      .class("grid min-w-0 gap-3")
      .children(
        h.h3.class("font-medium").children(title),
        h.p.class("text-muted-foreground text-sm").children(copy.description),
        DataTable(h, {
          props: {
            label: title,
            locale,
            columnDefs: previewColumns(copy),
            initialState: { pageSize: previewPageSizes[0] },
            features: {
              pagination: { mode: "client", pageSizes: previewPageSizes },
              rowActions: true,
            },
            rowData: model.rows.map((row) => ({
              id: row.id,
              label: row.title,
              cells: {
                title: row.title,
                enabled: row.enabled,
                members: projectMembers(row.members),
                updated: row.updated,
              },
              actions: [actions.row],
            })),
            selection: {
              selectedRowIds: model.selected,
              bulkActions: [actions.bulk],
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

const AdvancedMessage = UiSchema.TaggedEnum({
  LoadingToggled: {},
  EmptyToggled: {},
  ErrorToggled: {},
  RefreshRequested: {},
  RefreshCompleted: {},
  RouteQueryReceived: { state: DataTableQuerySchema },
  RouteQueryRequested: { state: DataTableQuerySchema },
  Selected: { ids: Schema.Array(Schema.String) },
  Reordered: { ids: Schema.Array(Schema.String) },
  Report: { text: Schema.String },
  Edited: { id: Schema.String, edit: DataTableEdit },
}).annotate({ identifier: "DataTableAdvancedPreviewMessage" });
const SimulateErrorButton = Html.ref("DataTablePreviewSimulateError", "button");
const SimulateRefresh = Command.make(
  "DataTablePreview/SimulateRefresh",
  {},
  () =>
    Effect.sleep(previewRefreshDelay).pipe(
      Effect.as(AdvancedMessage.RefreshCompleted()),
    ),
);
const isQuery = Schema.is(DataTableQuerySchema);
const RouteQuery = Mount.makeStream(
  "DataTablePreview/RouteQuery",
  { args: { request: Schema.NullOr(DataTableQuerySchema) } },
  (node: HTMLElement, _, changes) =>
    Stream.merge(
      Stream.fromEventListener<CustomEvent>(node, tablePreviewQuery.state).pipe(
        Stream.map(({ detail }) => detail),
        Stream.filter(isQuery),
        Stream.map((state) => AdvancedMessage.RouteQueryReceived({ state })),
      ),
      changes.pipe(
        Stream.tap(({ request }) =>
          Effect.sync(() => {
            node.dispatchEvent(
              new CustomEvent(
                request ? tablePreviewQuery.change : tablePreviewQuery.read,
                {
                  bubbles: true,
                  detail: request,
                },
              ),
            );
          }),
        ),
        Stream.drain,
      ),
    ),
);
const AdvancedPreview = Html.component({
  name: "DataTableAdvancedPreview",
  model: Schema.Struct({
    mode: PreviewTableState,
    ids: Schema.Array(Schema.String),
    selected: Schema.Array(Schema.String),
    feedback: Schema.String,
    members: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    query: Schema.NullOr(DataTableQuerySchema),
    request: Schema.NullOr(DataTableQuerySchema),
  }).annotate({ identifier: "DataTableAdvancedPreviewModel" }),
  message: AdvancedMessage,
}).make({
  init: () => ({
    mode: "ready",
    ids: projects.map(({ id }) => id),
    selected: [],
    feedback: "",
    members: {},
    query: null,
    request: null,
  }),
  update: {
    LoadingToggled: ($) =>
      $.evolve({ mode: togglePreviewTableState($.model.mode, "loading") }),
    EmptyToggled: ($) =>
      $.evolve({ mode: togglePreviewTableState($.model.mode, "empty") }),
    ErrorToggled: ($) =>
      $.evolve({ mode: togglePreviewTableState($.model.mode, "error") }),
    RefreshRequested: ($) => {
      const { mode } = $.model;
      const next = beginPreviewRefresh(mode);
      if (next === mode) return $.model;
      const refreshing = $.evolve({ mode: next }).run(SimulateRefresh.make({}));
      return mode === "error"
        ? refreshing.run(
            HtmlCommand.focus(SimulateErrorButton, () => Component.noop),
          )
        : refreshing;
    },
    RefreshCompleted: ($) => $.evolve({ mode: "ready" }),
    RouteQueryReceived: ($, { state }) => $.evolve({ query: state }),
    RouteQueryRequested: ($, { state }) =>
      $.model.query ? $.evolve({ request: state }) : $.model,
    Selected: ($, { ids }) => $.evolve({ selected: ids }),
    Reordered: ($, { ids }) => $.evolve({ ids }),
    Report: ($, { text }) => $.evolve({ feedback: text }),
    Edited: ($, { id, edit }) => {
      const project = projects.find((project) => project.id === id);
      if (!project || edit._tag === "SetBoolean") return $.model;
      const current =
        $.model.members[id] ??
        getProjectMembers(project).map(({ value }) => value);
      const next =
        edit._tag === "AddItem"
          ? [...new Set([...current, edit.itemId])]
          : current.filter((value) => value !== edit.itemId);
      return $.evolve({ members: { ...$.model.members, [id]: next } });
    },
  },
  view: (h, model) => {
    const loading = model.mode === "loading";
    const empty = model.mode === "empty";
    const error = model.mode === "error";
    const refreshPending = isPreviewRefreshPending(model.mode);
    const locale = getLocale();
    const title = m.data_table_preview_kitchen_sink();
    const copy = previewLabels(locale);
    const groups = [
      {
        id: "status",
        label: "Status",
        movable: true,
        groups: ["Backlog", "In Progress", "Review", "Shipped"].map((id) => ({
          id,
          label: id,
          empty: `No projects are currently ${id.toLowerCase()}.`,
        })),
      },
      {
        id: "owner",
        label: "Owner",
        groups: ["Ada", "Grace", "Hedy", "Linus"].map((id) => ({
          id,
          label: id,
        })),
      },
    ];
    const columns: readonly DataTableColumn[] = [
      {
        id: "name",
        headerName: copy.project,
        type: "reference",
        typeOptions: { imageVariant: "none" },
      },
      { id: "summary", headerName: "Summary", type: "text" },
      {
        id: "ownerProfile",
        headerName: m.data_table_preview_user(),
        type: "reference",
        minWidth: 210,
      },
      {
        id: "status",
        headerName: "Status",
        type: "text",
        display: "badge",
        typeOptions: {
          options: projectStatusOptions.map((option) => ({
            ...option,
            icon: statusIcons[option.value],
          })),
        },
      },
      {
        id: "owner",
        headerName: "Owner",
        type: "list",
        display: "icon",
        actionsLabel: m.data_table_preview_member_actions(),
        itemActions: [
          { id: "impersonate", name: m.data_table_preview_impersonate() },
          {
            id: "ban",
            name: m.data_table_preview_ban(),
            variant: "destructive",
          },
        ],
      },
      {
        id: "categories",
        headerName: m.data_table_preview_categories(),
        type: "list",
        display: "badge",
        emptyLabel: m.data_table_preview_no_items(),
      },
      {
        id: "members",
        headerName: m.data_table_preview_members(),
        type: "list",
        width: 280,
        emptyLabel: m.data_table_preview_no_items(),
        options: exampleMembers,
        allowRemove: true,
        manageLabel: m.data_table_preview_manage_members(),
      },
      { id: "score", headerName: "Score", type: "number" },
      {
        id: "shipped",
        headerName: m.data_table_preview_shipped(),
        type: "boolean",
      },
      { id: "updated", headerName: copy.updated, type: "date" },
      {
        id: "updatedAt",
        headerName: m.data_table_preview_updated_at(),
        type: "dateTime",
        typeOptions: { timeZone: "UTC", hour12: false },
      },
    ];
    const byId = new Map(projects.map((project) => [project.id, project]));
    return h.section
      .attr("aria-label", title)
      .onMount(RouteQuery({ request: model.request }))
      .class("grid min-w-0 gap-3")
      .children(
        h.div
          .class("flex flex-wrap items-center justify-between gap-2")
          .children(
            h.h3.class("font-medium").children(title),
            h.div.class("flex flex-wrap gap-2").children(
              Button(h, {
                size: "sm",
                variant: loading ? "secondary" : "outline",
                props: { disabled: refreshPending },
                onPress: AdvancedMessage.LoadingToggled(),
              })
                .attr("aria-pressed", loading ? "true" : "false")
                .children(m.data_table_preview_loading()),
              Button(h, {
                size: "sm",
                variant: empty ? "secondary" : "outline",
                props: { disabled: refreshPending },
                onPress: AdvancedMessage.EmptyToggled(),
              })
                .attr("aria-pressed", empty ? "true" : "false")
                .children(m.data_table_preview_empty()),
              Button(h, {
                size: "sm",
                variant: error ? "secondary" : "outline",
                props: {
                  disabled: refreshPending,
                  focusableWhenDisabled: true,
                },
                onPress: AdvancedMessage.ErrorToggled(),
              })
                .ref(SimulateErrorButton)
                .attr("aria-pressed", error ? "true" : "false")
                .children(m.data_table_preview_error()),
            ),
          ),
        h.p
          .class("text-muted-foreground text-sm")
          .children(m.data_table_preview_kitchen_sink_description()),
        h.p
          .class("text-muted-foreground text-sm")
          .children(m.data_table_preview_refresh_hint()),
        DataTable(h, {
          props: {
            label: title,
            classes: {
              cell: `${tableClasses.cell} data-[column-id=summary]:text-muted-foreground [&[data-column-id=summary]>div]:line-clamp-2 [&[data-column-id=summary]>div]:leading-5`,
            },
            rowActivation: true,
            locale,
            columnDefs: columns,
            status: {
              loading: loading || refreshPending,
              estimatedRows: projects.length,
              ...(error ? { error: m.data_table_preview_error_message() } : {}),
            },
            ...(model.query ? { state: model.query } : {}),
            features: {
              refresh: true,
              grouping: empty
                ? undefined
                : {
                    initial: ["status"],
                    fields: groups.map((field) => ({
                      ...field,
                      actions: [
                        {
                          id: "show",
                          name: m.data_table_preview_show_group_name(),
                        },
                      ],
                    })),
                  },
              reordering: true,
              rowActions: true,
              export: { baseName: "projects", scope: "filteredRows" },
              gallery: {
                name: "name",
                description: "summary",
                tags: ["status", "categories"],
              },
            },
            selection: {
              selectedRowIds: model.selected,
              bulkActions: model.selected.some(
                (id) => byId.get(id)?.status !== "Shipped",
              )
                ? [
                    {
                      id: "archive",
                      name: copy.archive,
                      variant: "destructive",
                    },
                  ]
                : [],
            },
            rowData:
              model.mode !== "ready" && model.mode !== "refreshing"
                ? []
                : model.ids.flatMap((id) => {
                    const project = byId.get(id);
                    if (!project) return [];
                    const { name, summary, status, owner, score, updated } =
                      project;
                    const members = model.members[id];
                    return [
                      {
                        id,
                        label: name,
                        groups: { status: [status], owner: [owner] },
                        actions: [
                          { id: "open", name: "Open" },
                          { id: "edit", name: "Edit" },
                          ...(status === "Shipped"
                            ? []
                            : [
                                {
                                  id: "archive",
                                  name: copy.archive,
                                  variant: "destructive" as const,
                                },
                              ]),
                        ],
                        cells: {
                          name: { label: name, description: id },
                          summary,
                          status,
                          categories: getProjectCategories(project),
                          score,
                          updated,
                          ownerProfile: {
                            label: owner,
                            description: `${owner.toLowerCase()}@example.com`,
                            imageSrc:
                              owner === "Hedy" ? null : "/demo-member.svg",
                          },
                          owner: [{ value: owner, label: owner }],
                          members: members
                            ? members.flatMap(
                                (value) =>
                                  exampleMembers.find(
                                    (item) => item.value === value,
                                  ) ?? [],
                              )
                            : getProjectMembers(project),
                          shipped: status === "Shipped",
                          updatedAt: `${updated}T14:30:00Z`,
                        },
                      },
                    ];
                  }),
          },
          onEmit: (event) => {
            switch (event._tag) {
              case "RefreshRequested":
                return AdvancedMessage.RefreshRequested();
              case "RowActivated":
                return AdvancedMessage.Report({
                  text: `Selected ${byId.get(event.rowId)?.name}`,
                });
              case "StateChanged":
                return AdvancedMessage.RouteQueryRequested({
                  state: event.state,
                });
              case "ItemActionRequested":
                return AdvancedMessage.Report({
                  text: m.data_table_preview_member_action_status({
                    action:
                      event.actionId === "ban"
                        ? m.data_table_preview_ban()
                        : m.data_table_preview_impersonate(),
                    name: event.itemId,
                    row: event.rowId,
                  }),
                });
              case "RowsReordered":
                return AdvancedMessage.Reordered({ ids: event.rowIds });
              case "SelectionChanged":
                return AdvancedMessage.Selected({ ids: event.selectedRowIds });
              case "CellEditRequested":
                return AdvancedMessage.Edited({
                  id: event.rowId,
                  edit: event.edit,
                });
              case "GroupActionRequested":
                return AdvancedMessage.Report({
                  text: m.data_table_preview_group_name({
                    group: event.groupId,
                  }),
                });
              case "GroupMoveRequested":
                return AdvancedMessage.Report({
                  text: `Move ${byId.get(event.rowId)?.name} to ${event.groupId}`,
                });
              case "RowActionRequested":
                return AdvancedMessage.Report({
                  text: `${event.actionId}: ${byId.get(event.rowId)?.name}`,
                });
              case "BulkActionRequested":
                return AdvancedMessage.Report({
                  text: `${copy.archive}: ${event.rowIds.length}`,
                });
              default:
                return undefined;
            }
          },
        }),
        h.p
          .attr("role", "status")
          .class("text-muted-foreground text-sm")
          .children(model.feedback),
      );
  },
});

export const Preview = Html.component({
  name: "DataTableBothPreviews",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div
      .class("grid gap-6")
      .children(CommonPreview(h, {}), AdvancedPreview(h, {})),
});
