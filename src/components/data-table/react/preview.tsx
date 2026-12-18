import {
  DataTable,
  type DataTableColDef,
  type DataTableGroupAction,
  type DataTableRowAction,
} from "./.";
import { Button } from "@/components/ui/button";
import {
  Archive,
  Ban,
  CircleCheck,
  Clock,
  ExternalLink,
  Eye,
  Info,
  LogIn,
  Minus,
  Pencil,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { Effect, Schema } from "effect";
import { DEFAULT_PAGE_SIZE } from "@/lib/query";
import { tablePreviewQuery } from "../query.preview";
import { DataTableQuerySchema, type DataTablePublicState } from "../schema";
import * as m from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import {
  exampleMembers,
  getProjectCategories,
  getProjectMembers,
  projectStatusOptions,
  projects,
  type Project,
} from "../projects.preview";
import { DataTableEdit as Edit } from "../index";
import {
  archivePreviewRows,
  beginPreviewRefresh,
  editPreviewRows,
  isPreviewRefreshPending,
  previewActions,
  previewColumns,
  previewLabels,
  previewPageSizes,
  previewPeople,
  previewRows,
  previewRefreshDelay,
  projectMembers,
  togglePreviewTableState,
  type PreviewRow,
  type PreviewTableState,
} from "../index.preview";

const statusIcons = {
  Backlog: Minus,
  "In Progress": Clock,
  Review: Eye,
  Shipped: CircleCheck,
};

const projectColumns = ({
  setMemberAction,
  setPreviewProjects,
}: {
  setMemberAction: (action: {
    action: string;
    name: string;
    row: string;
  }) => void;
  setPreviewProjects: Dispatch<SetStateAction<Project[]>>;
}): DataTableColDef<Project>[] => [
  {
    field: "name",
    headerName: previewLabels(getLocale()).project,
    type: "reference",
    typeOptions: {
      imageVariant: "none",
      getItem: ({ name, id }) => ({ label: name, description: id }),
    },
  },
  {
    field: "summary",
    headerName: "Summary",
    cellRenderer: ({ data }) => (
      <span className="text-muted-foreground line-clamp-2 max-w-[24rem] leading-5">
        {data.summary}
      </span>
    ),
  },
  {
    colId: "ownerProfile",
    headerName: m.data_table_preview_user(),
    type: "reference",
    minWidth: 210,
    typeOptions: {
      getItem: (project) => ({
        label: project.owner,
        description: `${project.owner.toLowerCase()}@example.com`,
        imageSrc: project.owner === "Hedy" ? null : "/demo-member.svg",
      }),
    },
  },
  {
    field: "status",
    headerName: "Status",
    type: "text",
    display: "badge",
    typeOptions: {
      options: projectStatusOptions.map((option) => {
        const Icon = statusIcons[option.value];
        return { ...option, icon: <Icon /> };
      }),
    },
  },
  {
    field: "owner",
    headerName: "Owner",
    type: "list",
    typeOptions: {
      emptyLabel: "—",
      display: "icon",
      getItems: (project) => [{ value: project.owner, label: project.owner }],
      actionsLabel: m.data_table_preview_member_actions(),
      itemActions: [
        {
          name: m.data_table_preview_impersonate(),
          icon: <LogIn />,
          onClick: ({ item, row }) =>
            setMemberAction({
              action: m.data_table_preview_impersonate(),
              name: item.label,
              row: row.id,
            }),
        },
        {
          name: m.data_table_preview_ban(),
          icon: <Ban />,
          variant: "destructive",
          onClick: ({ item, row }) =>
            setMemberAction({
              action: m.data_table_preview_ban(),
              name: item.label,
              row: row.id,
            }),
        },
      ],
    },
  },
  {
    colId: "categories",
    headerName: m.data_table_preview_categories(),
    type: "list",
    typeOptions: {
      display: "badge",
      emptyLabel: m.data_table_preview_no_items(),
      getItems: getProjectCategories,
    },
  },
  {
    colId: "members",
    headerName: m.data_table_preview_members(),
    type: "list",
    width: 280,
    typeOptions: {
      display: "list",
      emptyLabel: m.data_table_preview_no_items(),
      getItems: getProjectMembers,
      getOptions: () => exampleMembers,
      manageLabel: m.data_table_preview_manage_members(),
      onAdd: ({ value, row }) => {
        const member = exampleMembers.find((item) => item.value === value);
        if (!member) return;
        setPreviewProjects((current) =>
          current.map((project) =>
            project.id === row.id &&
            !getProjectMembers(project).some((item) => item.value === value)
              ? { ...project, members: [...getProjectMembers(project), member] }
              : project,
          ),
        );
      },
      onRemove: ({ value, row }) =>
        setPreviewProjects((current) =>
          current.map((project) =>
            project.id === row.id
              ? {
                  ...project,
                  members: getProjectMembers(project).filter(
                    (item) => item.value !== value,
                  ),
                }
              : project,
          ),
        ),
    },
  },
  {
    field: "score",
    headerName: "Score",
    type: "number",
  },
  {
    colId: "shipped",
    headerName: m.data_table_preview_shipped(),
    valueGetter: ({ data }) => data.status === "Shipped",
    type: "boolean",
  },
  {
    field: "updated",
    headerName: "Updated",
    type: "date",
    typeOptions: { dateStyle: "medium" },
  },
  {
    colId: "updatedAt",
    headerName: m.data_table_preview_updated_at(),
    valueGetter: ({ data }) => `${data.updated}T14:30:00Z`,
    type: "dateTime",
    typeOptions: { timeZone: "UTC", hour12: false },
  },
];

const rowActions: DataTableRowAction<Project>[] = [
  {
    name: "Open",
    icon: <ExternalLink />,
    onClick: (project) => window.alert(`Open ${project.name}`),
  },
  {
    name: "Edit",
    icon: <Pencil />,
    onClick: (project) => window.alert(`Edit ${project.name}`),
  },
  {
    name: "Archive",
    icon: <Archive />,
    variant: "destructive",
    visible: (project) => project.status !== "Shipped",
    onClick: (project) => window.alert(`Archive ${project.name}`),
  },
];

export function AdvancedPreview({
  search,
  onQueryChange,
}: {
  search: DataTablePublicState;
  onQueryChange: (query: DataTablePublicState) => void;
}) {
  const [mode, setMode] = useState<PreviewTableState>("ready");
  const simulateErrorButton = useRef<HTMLButtonElement>(null);
  const loading = mode === "loading";
  const empty = mode === "empty";
  const error = mode === "error";
  const refreshPending = isPreviewRefreshPending(mode);
  useEffect(() => {
    if (!refreshPending) return;
    return Effect.runCallback(
      Effect.sleep(previewRefreshDelay).pipe(
        Effect.andThen(Effect.sync(() => setMode("ready"))),
      ),
    );
  }, [refreshPending]);
  const [previewProjects, setPreviewProjects] = useState(projects);
  const [memberAction, setMemberAction] = useState<{
    action: string;
    name: string;
    row: string;
  } | null>(null);
  const columns = projectColumns({ setMemberAction, setPreviewProjects });
  const title = m.data_table_preview_kitchen_sink();
  const groupActions: DataTableGroupAction[] = [
    {
      name: m.data_table_preview_show_group_name(),
      icon: <Info />,
      onClick: (group) =>
        window.alert(m.data_table_preview_group_name({ group })),
    },
  ];
  return (
    <section aria-label={title} className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">{title}</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={loading ? "secondary" : "outline"}
            aria-pressed={loading}
            disabled={refreshPending}
            onClick={() =>
              setMode((current) => togglePreviewTableState(current, "loading"))
            }
          >
            {m.data_table_preview_loading()}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={empty ? "secondary" : "outline"}
            aria-pressed={empty}
            disabled={refreshPending}
            onClick={() =>
              setMode((current) => togglePreviewTableState(current, "empty"))
            }
          >
            {m.data_table_preview_empty()}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={error ? "secondary" : "outline"}
            aria-pressed={error}
            aria-disabled={refreshPending || undefined}
            ref={simulateErrorButton}
            onClick={() =>
              setMode((current) => togglePreviewTableState(current, "error"))
            }
          >
            {m.data_table_preview_error()}
          </Button>
        </div>
      </div>
      <p className="text-muted-foreground text-sm">
        {m.data_table_preview_kitchen_sink_description()}
      </p>
      <p className="text-muted-foreground text-sm">
        {m.data_table_preview_refresh_hint()}
      </p>
      <DataTable
        columnDefs={columns}
        state={search}
        onStateChange={onQueryChange}
        getRowId={(project) => project.id}
        rowData={
          mode === "ready" || mode === "refreshing" ? previewProjects : []
        }
        status={{
          loading: loading || refreshPending,
          estimatedRows: projects.length,
          error: error ? m.data_table_preview_error_message() : undefined,
        }}
        features={{
          refresh: () => {
            if (error) {
              simulateErrorButton.current?.focus();
            }
            setMode(beginPreviewRefresh);
          },
          reordering: {
            getRowLabel: (project) => project.name,
            onReorder: setPreviewProjects,
          },
          export: { baseName: "projects", scope: "filteredRows" },
          gallery: {
            name: "name",
            description: "summary",
            tags: ["status", "categories"],
          },
          rowActions: { items: rowActions },
          selection: {
            bulkActions: {
              label: "Actions",
              items: [
                {
                  name: "Archive",
                  icon: <Archive />,
                  variant: "destructive",
                  visible: (selectedProjects) =>
                    selectedProjects.some(
                      (project) => project.status !== "Shipped",
                    ),
                  onClick: (selectedProjects) =>
                    window.alert(`Archive ${selectedProjects.length} projects`),
                },
              ],
            },
          },
          grouping: empty
            ? undefined
            : {
                initial: ["status"],
                getRowLabel: (project) => project.name,
                fields: [
                  {
                    id: "status",
                    label: "Status",
                    actionsLabel: m.data_table_preview_group_actions(),
                    actions: groupActions,
                    getGroupId: (project) => project.status,
                    getGroupIds: () => [
                      "Backlog",
                      "In Progress",
                      "Review",
                      "Shipped",
                    ],
                    renderGroupLabel: (status) => status,
                    renderEmptyGroup: (status) =>
                      `No projects are currently ${status.toLowerCase()}.`,
                    onMoveToGroup: (project, status) =>
                      window.alert(`Move ${project.name} to ${status}`),
                  },
                  {
                    id: "owner",
                    label: "Owner",
                    actionsLabel: m.data_table_preview_group_actions(),
                    actions: groupActions,
                    getGroupId: (project) => project.owner,
                    getGroupIds: () => ["Ada", "Grace", "Hedy", "Linus"],
                    renderGroupLabel: (owner) => owner,
                  },
                ],
              },
        }}
        onRowClicked={(project) => window.alert(`Selected ${project.name}`)}
      />
      <p role="status" className="text-muted-foreground text-sm">
        {memberAction
          ? m.data_table_preview_member_action_status(memberAction)
          : null}
      </p>
    </section>
  );
}

function CommonPreview() {
  const locale = getLocale();
  const copy = previewLabels(locale);
  const actions = previewActions(copy);
  const [rows, setRows] = useState(previewRows);
  const archive = (rowIds: readonly string[]) =>
    setRows((current) => archivePreviewRows(current, rowIds));
  const edit = (rowId: string, edit: typeof Edit.Type) =>
    setRows((current) => editPreviewRows(current, rowId, edit));
  const columns = previewColumns(copy).flatMap(
    (column): DataTableColDef<PreviewRow>[] => {
      switch (column.type) {
        case "text":
          return [{ field: "title", headerName: column.headerName }];
        case "date":
          return [
            { field: "updated", headerName: column.headerName, type: "date" },
          ];
        case "boolean":
          return [
            {
              field: "enabled",
              headerName: column.headerName,
              type: "boolean",
              typeOptions: {
                getAriaLabel: (row) => `${column.headerName}: ${row.title}`,
                onChange: ({ row, value }) =>
                  edit(row.id, Edit.SetBoolean({ value })),
              },
            },
          ];
        case "list":
          return [
            {
              field: "members",
              headerName: column.headerName,
              type: "list",
              typeOptions: {
                emptyLabel: "—",
                getItems: (row) => projectMembers(row.members),
                getOptions: () => previewPeople,
                manageLabel: copy.manage,
                onAdd: ({ row, value }) =>
                  edit(row.id, Edit.AddItem({ itemId: value })),
                onRemove: ({ row, value }) =>
                  edit(row.id, Edit.RemoveItem({ itemId: value })),
              },
            },
          ];
        default:
          return [];
      }
    },
  );
  return (
    <section aria-label={copy.title} className="grid min-w-0 gap-3">
      <h3 className="font-medium">{copy.title}</h3>
      <p className="text-muted-foreground text-sm">{copy.description}</p>
      <DataTable
        columnDefs={columns}
        getRowId={(row) => row.id}
        locale={locale}
        rowData={rows}
        initialState={{ pageSize: previewPageSizes[0] }}
        features={{
          search: true,
          pagination: { mode: "client", pageSizes: previewPageSizes },
          rowActions: {
            items: [{ ...actions.row, onClick: (row) => archive([row.id]) }],
          },
          selection: {
            bulkActions: {
              items: [
                {
                  ...actions.bulk,
                  onClick: (rows) => archive(rows.map(({ id }) => id)),
                },
              ],
            },
          },
        }}
      />
    </section>
  );
}

export function Preview() {
  const container = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState<DataTablePublicState>({
    page: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const receive = (event: Event) => {
      if (
        event instanceof CustomEvent &&
        Schema.is(DataTableQuerySchema)(event.detail)
      ) {
        setSearch(event.detail);
      }
    };
    node.addEventListener(tablePreviewQuery.state, receive);
    node.dispatchEvent(
      new CustomEvent(tablePreviewQuery.read, { bubbles: true }),
    );
    return () => node.removeEventListener(tablePreviewQuery.state, receive);
  }, []);
  return (
    <div className="grid gap-6">
      <CommonPreview />
      <div ref={container}>
        <AdvancedPreview
          search={search}
          onQueryChange={(query) => {
            setSearch(query);
            container.current?.dispatchEvent(
              new CustomEvent(tablePreviewQuery.change, {
                bubbles: true,
                detail: query,
              }),
            );
          }}
        />
      </div>
    </div>
  );
}
