import { HtmlServer } from "@effect/ui/html";
import { Effect, Option, Schema } from "effect";
import { m } from "../../dist/paraglide/messages.js";
import { DataTable } from "../components/data-table/index.html.ts";
import {
  type DataTableProps,
  DataTableQuery,
} from "../components/data-table/index.ts";
import { projectMembers, projectRows } from "./projects.ts";

export const dataTablePage = async (request: Request) => {
  const url = new URL(request.url);
  const virtual = url.searchParams.get("virtual") === "1";
  const locale = url.pathname === "/fr/data-table" ? "fr" : "en";
  const initialQuery = Schema.decodeUnknownOption(
    Schema.fromJsonString(DataTableQuery),
  )(url.searchParams.get("table"));
  const options = { locale } as const;
  const title = m.data_table_preview_kitchen_sink({}, options);
  const archive = {
    id: "archive",
    label: m.adapter_table_archive({}, options),
    variant: "destructive",
  } as const;
  const props: DataTableProps = {
    columns: [
      {
        id: "name",
        label: m.adapter_table_project({}, options),
        sortable: true,
        kind: "title",
      },
      {
        id: "summary",
        label: m.adapter_table_summary({}, options),
        sortable: true,
        kind: "muted",
      },
      {
        id: "ownerProfile",
        label: m.data_table_preview_user({}, options),
        sortable: true,
        kind: "reference",
      },
      {
        id: "status",
        label: m.adapter_table_status({}, options),
        sortable: true,
        kind: "badge",
      },
      {
        id: "owner",
        label: m.adapter_table_owner({}, options),
        sortable: true,
        kind: "icons",
      },
      {
        id: "category",
        label: m.adapter_table_category({}, options),
        sortable: true,
      },
      {
        id: "members",
        label: m.data_table_preview_members({}, options),
        sortable: true,
        kind: "members",
      },
      {
        id: "score",
        label: m.adapter_table_score({}, options),
        sortable: true,
        kind: "number",
      },
      {
        id: "shipped",
        label: m.data_table_preview_shipped({}, options),
        sortable: true,
        kind: "boolean",
      },
      {
        id: "updated",
        label: m.adapter_table_updated({}, options),
        sortable: true,
        kind: "date",
      },
      {
        id: "updatedAt",
        label: m.data_table_preview_updated_at({}, options),
        sortable: true,
        kind: "dateTime",
      },
    ],
    rows: virtual
      ? Array.from({ length: 125 }, (_, index) =>
          projectRows.map((row) => ({ ...row, id: `${row.id}-${index + 1}` })),
        ).flat()
      : projectRows,
    actions: [
      { id: "open", label: m.adapter_table_open({}, options) },
      { id: "edit", label: m.adapter_table_edit({}, options) },
      archive,
    ],
    locale,
    pageSize: virtual ? 1000 : 10,
    reportQueryChanges: true,
    ...(Option.isSome(initialQuery)
      ? { initialQuery: initialQuery.value }
      : {}),
    features: {
      selection: true,
      rowActivation: true,
      reordering: !virtual,
      bulkActions: [archive],
      groupActions: [
        {
          id: "show",
          label: m.data_table_preview_show_group_name({}, options),
        },
      ],
      ownerActions: [
        {
          id: "impersonate",
          label: m.data_table_preview_impersonate({}, options),
        },
        {
          id: "ban",
          label: m.data_table_preview_ban({}, options),
          variant: "destructive",
        },
      ],
      groups: [
        {
          id: "status",
          values: [
            { id: "Backlog", label: m.adapter_table_backlog({}, options) },
            {
              id: "In Progress",
              label: m.adapter_table_in_progress({}, options),
            },
            { id: "Review", label: m.adapter_table_review({}, options) },
            { id: "Shipped", label: m.data_table_preview_shipped({}, options) },
          ],
          movable: true,
        },
        {
          id: "owner",
          values: ["Ada", "Grace", "Hedy", "Linus"].map((id) => ({
            id,
            label: id,
          })),
        },
      ],
      initialGroups: virtual ? [] : ["status"],
      members: projectMembers,
      exportName: "projects",
      gallery: {
        title: "name",
        description: "summary",
        tags: ["status", "category"],
      },
      controls: {
        filters: m.adapter_table_filters({}, options),
        contains: m.adapter_table_contains({}, options),
        equals: m.adapter_table_equals({}, options),
        startsWith: m.adapter_table_starts_with({}, options),
        endsWith: m.adapter_table_ends_with({}, options),
        min: m.adapter_table_min({}, options),
        max: m.adapter_table_max({}, options),
        any: m.adapter_table_any({}, options),
        sorting: m.adapter_table_sort({}, options),
        clearSort: m.adapter_table_clear_sort({}, options),
        columns: m.adapter_table_columns({}, options),
        groupBy: m.adapter_table_group_by({}, options),
        view: m.adapter_table_view({}, options),
        table: m.adapter_table_grid({}, options),
        gallery: m.adapter_table_gallery({}, options),
        export: m.adapter_table_export({}, options),
        ownerActions: m.data_table_preview_member_actions({}, options),
        groupActions: m.data_table_preview_group_actions({}, options),
        members: m.data_table_preview_manage_members({}, options),
        noMembers: m.data_table_preview_no_items({}, options),
        emptyGroup: m.adapter_table_empty_group({}, options),
        selectPage: m.adapter_table_select_page({}, options),
        selectRow: m.adapter_table_select({}, options),
        activate: m.adapter_table_select({}, options),
        moveUp: m.adapter_table_move_up({}, options),
        moveDown: m.adapter_table_move_down({}, options),
        moveTo: m.adapter_table_move_to({}, options),
        yes: m.data_table_preview_true({}, options),
        no: m.data_table_preview_false({}, options),
        loading: m.page_loading({}, options),
      },
    },
    labels: {
      caption: title,
      search: m.adapter_table_search({}, options),
      empty: m.adapter_table_empty({}, options),
      actions: m.adapter_table_actions({}, options),
      pagination: m.adapter_table_pagination({}, options),
      previous: m.adapter_table_previous({}, options),
      next: m.adapter_table_next({}, options),
    },
  };
  const rendered = await Effect.runPromise(
    HtmlServer.renderToHtml(DataTable, props, { includeProps: true }),
  );

  return new Response(
    HtmlServer.document(
      `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="/basecoat.css">
  <link rel="stylesheet" href="/data-table.css">
</head>
<body>
  <main class="data-table-demo">
    <nav><a href="/data-table${virtual ? "?virtual=1" : ""}" hreflang="en" lang="en">English</a> / <a href="/fr/data-table${virtual ? "?virtual=1" : ""}" hreflang="fr" lang="fr">Français</a></nav>
    <a href="${url.pathname}${virtual ? "" : "?virtual=1"}">${virtual ? title : m.adapter_table_virtual_demo({}, options)}</a>
    <section class="data-table-preview">
      <header class="data-table-preview-header">
        <h1 class="text-base leading-normal font-medium">${title}</h1>
        <p class="text-sm text-muted-foreground">${m.data_table_preview_kitchen_sink_description({}, options)}</p>
      </header>
      <div id="data-table"><!--app-html--></div>
    </section>
    <output id="selected-evaluation" class="text-sm text-muted-foreground"></output>
  </main>
  <script type="module" src="/data-table.js"></script>
</body>
</html>`,
      rendered,
    ),
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
};
