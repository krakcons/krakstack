import { Component, UiSchema } from "@effect/ui";
import { Schema } from "effect";

const Column = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  sortable: Schema.optional(Schema.Boolean),
  kind: Schema.optional(
    Schema.Literals([
      "title",
      "muted",
      "reference",
      "badge",
      "icons",
      "members",
      "number",
      "boolean",
      "date",
      "dateTime",
    ]),
  ),
}).annotate({ identifier: "DataTableColumn" });

const Member = Schema.Struct({ id: Schema.String, label: Schema.String });
const Texts = Schema.Array(Schema.String);
const Group = Schema.Struct({
  id: Schema.String,
  values: Schema.Array(Member),
  movable: Schema.optional(Schema.Boolean),
});

const Row = Schema.Struct({
  id: Schema.String,
  cells: Schema.Record(
    Schema.String,
    Schema.NullOr(Schema.Union([Schema.String, Schema.Finite, Schema.Boolean])),
  ),
  members: Schema.optional(Texts),
  reference: Schema.optional(
    Schema.Struct({
      description: Schema.String,
      image: Schema.optional(Schema.String),
    }),
  ),
  hiddenActions: Schema.optional(Texts),
}).annotate({ identifier: "DataTableRow" });

const Action = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  variant: Schema.optional(Schema.Literal("destructive")),
}).annotate({ identifier: "DataTableAction" });

export const DataTableFilterOperator = Schema.Literals([
  "contains",
  "equals",
  "startsWith",
  "endsWith",
  "min",
  "max",
]).annotate({ identifier: "DataTableFilterOperator" });
type DataTableFilterOperator = typeof DataTableFilterOperator.Type;

const DataTableFilter = Schema.Struct({
  operator: DataTableFilterOperator,
  value: Schema.String,
}).annotate({ identifier: "DataTableFilter" });

export const DataTableQuery = Schema.Struct({
  search: Schema.String,
  page: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  sort: Schema.NullOr(
    Schema.Struct({
      columnId: Schema.String,
      direction: Schema.Literals(["ascending", "descending"]),
    }),
  ),
  filters: Schema.Record(Schema.String, DataTableFilter),
}).annotate({ identifier: "EffectUiDataTableQuery" });
type DataTableQuery = typeof DataTableQuery.Type;

export const DataTableProps = Schema.Struct({
  columns: Schema.NonEmptyArray(Column),
  rows: Schema.Array(Row),
  actions: Schema.optional(Schema.Array(Action)),
  locale: Schema.Literals(["en", "fr"]),
  pageSize: Schema.Int.check(Schema.isGreaterThan(0)),
  virtualization: Schema.optional(Schema.Boolean),
  initialQuery: Schema.optional(DataTableQuery),
  reportQueryChanges: Schema.optional(Schema.Boolean),
  features: Schema.optional(
    Schema.Struct({
      selection: Schema.optional(Schema.Boolean),
      reordering: Schema.optional(Schema.Boolean),
      bulkActions: Schema.optional(Schema.Array(Action)),
      groupActions: Schema.optional(Schema.Array(Action)),
      ownerActions: Schema.optional(Schema.Array(Action)),
      groups: Schema.optional(Schema.Array(Group)),
      initialGroups: Schema.optional(Texts),
      members: Schema.optional(Schema.Array(Member)),
      exportName: Schema.optional(Schema.String),
      gallery: Schema.optional(
        Schema.Struct({
          title: Schema.String,
          description: Schema.String,
          tags: Texts,
        }),
      ),
      rowActivation: Schema.optional(Schema.Boolean),
      loading: Schema.optional(Schema.Boolean),
      controls: Schema.Record(Schema.String, Schema.String),
    }),
  ),
  labels: Schema.Struct({
    caption: Schema.String,
    search: Schema.String,
    empty: Schema.String,
    actions: Schema.String,
    pagination: Schema.String,
    previous: Schema.String,
    next: Schema.String,
  }),
}).annotate({ identifier: "DataTableProps" });
export type DataTableProps = typeof DataTableProps.Type;
export type DataTableRow = typeof Row.Type;

const DataTableModel = Schema.Struct({
  ...DataTableQuery.fields,
  hidden: Texts,
  groups: Texts,
  collapsed: Texts,
  selected: Texts,
  order: Texts,
  view: Schema.Literals(["table", "gallery"]),
  popup: Schema.NullOr(Schema.String),
  members: Schema.Record(Schema.String, Texts),
}).annotate({ identifier: "DataTableModel" });
type DataTableModel = typeof DataTableModel.Type;

export const DataTableMessage = UiSchema.TaggedEnum({
  UpdatedSearch: { value: Schema.String },
  ClickedSort: { columnId: Schema.String },
  ClearedSort: {},
  ClickedPreviousPage: {},
  ClickedNextPage: {},
  ClickedRowAction: { rowId: Schema.String, actionId: Schema.String },
  UpdatedFilter: { columnId: Schema.String, value: Schema.String },
  PickedFilterOperator: {
    columnId: Schema.String,
    operator: DataTableFilterOperator,
  },
  ToggledColumn: { columnId: Schema.String },
  ToggledGroup: { columnId: Schema.String },
  ToggledGroupRows: { groupKey: Schema.String },
  ClickedView: { view: Schema.Literals(["table", "gallery"]) },
  RequestedOpenPopover: { id: Schema.String },
  RequestedClosePopover: { id: Schema.String },
  ToggledRow: { rowId: Schema.String },
  ToggledPage: {},
  ClickedBulkAction: { actionId: Schema.String },
  ClickedGroupAction: { actionId: Schema.String, group: Schema.String },
  ClickedOwnerAction: { actionId: Schema.String, rowId: Schema.String },
  ClickedRow: { rowId: Schema.String },
  MovedMember: {
    rowId: Schema.String,
    memberId: Schema.String,
    added: Schema.Boolean,
  },
  DroppedRow: { rowId: Schema.String, targetId: Schema.String },
  DroppedInGroup: {
    rowId: Schema.String,
    columnId: Schema.String,
    value: Schema.String,
  },
  ClickedExport: { format: Schema.Literals(["csv", "json"]) },
}).annotate({ identifier: "DataTableMessage" });

export const DataTableEvents = UiSchema.TaggedEnum({
  ChangedQuery: { query: DataTableQuery },
  RequestedRowAction: { rowId: Schema.String, actionId: Schema.String },
  RequestedBulkAction: { rowIds: Texts, actionId: Schema.String },
  RequestedGroupAction: { group: Schema.String, actionId: Schema.String },
  RequestedOwnerAction: {
    rowId: Schema.String,
    owner: Schema.String,
    actionId: Schema.String,
  },
  ActivatedRow: { rowId: Schema.String },
  ReorderedRows: { rowIds: Texts },
  MovedToGroup: {
    rowId: Schema.String,
    columnId: Schema.String,
    value: Schema.String,
  },
  RequestedExport: {
    format: Schema.Literals(["csv", "json"]),
    name: Schema.String,
    content: Schema.String,
  },
}).annotate({ identifier: "DataTableEvents" });

const getCell = (row: typeof Row.Type, columnId: string) =>
  Object.hasOwn(row.cells, columnId) ? row.cells[columnId] : undefined;

export const getDataTableMembers = (props: DataTableProps, row: DataTableRow) =>
  (row.members ?? []).flatMap(
    (id) => props.features?.members?.filter((member) => member.id === id) ?? [],
  );

export const getDataTableValue = (
  props: DataTableProps,
  row: DataTableRow,
  columnId: string,
) =>
  props.columns.find(({ id }) => id === columnId)?.kind === "members"
    ? getDataTableMembers(props, row)
        .map(({ label }) => label)
        .join(", ")
    : getCell(row, columnId);

const getRows = (props: DataTableProps, model: DataTableModel) => {
  const rows = props.rows.map((row) => ({
    ...row,
    ...(Object.hasOwn(model.members, row.id)
      ? { members: model.members[row.id]! }
      : {}),
  }));
  const order = new Map(model.order.map((id, index) => [id, index]));
  return order.size
    ? rows.sort(
        (a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity),
      )
    : rows;
};

export const getVisibleColumns = (
  props: DataTableProps,
  model: DataTableModel,
) => props.columns.filter(({ id }) => !model.hidden.includes(id));

export const getDataTableFilterText = (
  props: DataTableProps,
  row: DataTableRow,
  id: string,
) =>
  String(getDataTableValue(props, row, id) ?? "").toLocaleLowerCase(
    props.locale,
  );

const getSort = (props: DataTableProps, model: DataTableModel) =>
  props.columns.some(
    (column) => column.sortable && column.id === model.sort?.columnId,
  )
    ? model.sort
    : null;

export const getDataTableFilter = (
  model: DataTableModel,
  id: string,
): typeof DataTableFilter.Type =>
  (Object.hasOwn(model.filters, id) ? model.filters[id] : undefined) ?? {
    operator: "contains",
    value: "",
  };

const matchesFilter = (
  operator: DataTableFilterOperator,
  actual: string | number | boolean | null | undefined,
  expected: string,
  locale: string,
) => {
  const text = String(actual ?? "").toLocaleLowerCase(locale);
  switch (operator) {
    case "contains":
      return text.includes(expected);
    case "equals":
      return text === expected;
    case "startsWith":
      return text.startsWith(expected);
    case "endsWith":
      return text.endsWith(expected);
    case "min":
      return typeof actual === "number"
        ? actual >= Number(expected)
        : Boolean(text) && text.slice(0, 10) >= expected;
    case "max":
      return typeof actual === "number"
        ? actual <= Number(expected)
        : Boolean(text) && text.slice(0, 10) <= expected;
  }
};

export const getDataTablePage = (
  props: DataTableProps,
  model: DataTableModel,
) => {
  const query = model.search.trim().toLocaleLowerCase(props.locale);
  const filters = props.columns.flatMap(({ id }) => {
    const { value, operator } = getDataTableFilter(model, id);
    const expected = value.trim().toLocaleLowerCase(props.locale);
    return expected ? [{ id, expected, operator }] : [];
  });
  const columns = getVisibleColumns(props, model);
  const rows = getRows(props, model).filter(
    (row) =>
      (!query ||
        columns.some(({ id }) =>
          getDataTableFilterText(props, row, id).includes(query),
        )) &&
      filters.every(({ id, expected, operator }) =>
        matchesFilter(
          operator,
          getDataTableValue(props, row, id),
          expected,
          props.locale,
        ),
      ),
  );
  const sort = getSort(props, model);
  const pageCount = Math.max(1, Math.ceil(rows.length / props.pageSize));
  const page = Math.min(model.page, pageCount - 1);
  const start = page * props.pageSize;
  if (!sort)
    return {
      page,
      pageCount,
      sort,
      rows: rows.slice(start, start + props.pageSize),
      filtered: rows,
    };

  const collator = new Intl.Collator(props.locale, { numeric: true });
  const sorted = [...rows].sort((a, b) => {
    const left = getDataTableValue(props, a, sort.columnId);
    const right = getDataTableValue(props, b, sort.columnId);
    if (left == null) return right == null ? 0 : 1;
    if (right == null) return -1;
    const order =
      typeof left === "number"
        ? typeof right === "number"
          ? left - right
          : -1
        : typeof right === "number"
          ? 1
          : collator.compare(String(left), String(right));
    return sort.direction === "ascending" ? order : -order;
  });
  return {
    page,
    pageCount,
    sort,
    rows: sorted.slice(start, start + props.pageSize),
    filtered: sorted,
  };
};

export const getGroupFields = (props: DataTableProps, model: DataTableModel) =>
  model.groups.flatMap(
    (id) => props.features?.groups?.filter((field) => field.id === id) ?? [],
  );

export type DataTableGroup = {
  readonly key: string;
  readonly label: string;
  readonly columnId: string;
  readonly value: string;
  readonly movable: boolean;
  readonly rows: readonly DataTableRow[];
  readonly children: readonly DataTableGroup[];
};

export const getDataTableGroups = (
  props: DataTableProps,
  model: DataTableModel,
  rows: readonly DataTableRow[],
) => {
  const fields = getGroupFields(props, model);
  const group = (
    index: number,
    source: readonly DataTableRow[],
    path: readonly string[],
  ): readonly DataTableGroup[] => {
    const field = fields[index];
    if (!field) return [];
    const values = new Map(field.values.map(({ id, label }) => [id, label]));
    const buckets = new Map<string, DataTableRow[]>();
    for (const row of source) {
      const value = getDataTableCellText(row, field.id);
      if (!values.has(value)) values.set(value, value);
      const bucket = buckets.get(value);
      if (bucket) bucket.push(row);
      else buckets.set(value, [row]);
    }
    return [...values].map(([value, label]) => {
      const branch = [...path, field.id, value];
      const rows = buckets.get(value) ?? [];
      return {
        key: JSON.stringify(branch),
        label,
        value,
        rows,
        columnId: field.id,
        movable: field.movable === true,
        children: rows.length ? group(index + 1, rows, branch) : [],
      };
    });
  };
  return group(0, rows, []);
};

const toggle = (items: readonly string[], item: string) =>
  items.includes(item) ? items.filter((id) => id !== item) : [...items, item];

const csvCell = (value: string | number | boolean | null) => {
  const text =
    typeof value === "string" && /^[\s]*[=+@-]|^[\t\r]/.test(value)
      ? `'${value}`
      : String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
};

export const serializeDataTableExport = (
  props: DataTableProps,
  model: DataTableModel,
  format: "csv" | "json",
) => {
  const columns = getVisibleColumns(props, model);
  const { filtered } = getDataTablePage(props, model);
  const records = filtered.map((row) =>
    columns.map(({ id }) => getDataTableValue(props, row, id) ?? null),
  );
  return format === "csv"
    ? [columns.map(({ label }) => label), ...records]
        .map((cells) => cells.map(csvCell).join(","))
        .join("\r\n") + "\r\n"
    : JSON.stringify(
        records.map((cells) =>
          Object.fromEntries(columns.map(({ id }, i) => [id, cells[i]])),
        ),
        null,
        2,
      );
};

export const dataTableOptions = {
  name: "DataTable",
  props: DataTableProps,
  model: DataTableModel,
  message: DataTableMessage,
  events: DataTableEvents,
} as const;

const DataTableDefinition = Component.define(dataTableOptions);

const queryEvents = (
  props: DataTableProps,
  model: DataTableModel,
  patch: Partial<DataTableQuery>,
) => {
  const { search, page, sort, filters } = { ...model, ...patch };
  return props.reportQueryChanges
    ? [DataTableEvents.ChangedQuery({ query: { search, page, sort, filters } })]
    : [];
};

export const dataTableBehavior = {
  init: DataTableDefinition.init(({ props }) => ({
    search: "",
    page: 0,
    sort: null,
    filters: {},
    hidden: [],
    groups: props.features?.initialGroups ?? [],
    collapsed: [],
    selected: [],
    order: [],
    view: "table",
    popup: null,
    members: {},
    ...props.initialQuery,
  })),
  update: DataTableDefinition.update({
    UpdatedSearch: ($, { value }) => {
      const patch = { search: value, page: 0 };
      return $.evolve(patch).emit(...queryEvents($.props, $.model, patch));
    },
    ClickedSort: ($, { columnId }) => {
      if (
        !$.props.columns.some(
          (column) => column.id === columnId && column.sortable,
        )
      )
        return $.model;
      const current = $.model.sort;
      const patch = {
        page: 0,
        sort: {
          columnId,
          direction:
            current?.columnId === columnId && current.direction === "ascending"
              ? "descending"
              : "ascending",
        },
      } satisfies Partial<DataTableQuery>;
      return $.evolve(patch).emit(...queryEvents($.props, $.model, patch));
    },
    ClearedSort: ($) => {
      const patch = { sort: null, page: 0 };
      return $.evolve(patch).emit(...queryEvents($.props, $.model, patch));
    },
    ClickedPreviousPage: ($) => {
      const { page } = getDataTablePage($.props, $.model);
      const patch = { page: Math.max(0, page - 1) };
      return $.evolve(patch).emit(...queryEvents($.props, $.model, patch));
    },
    ClickedNextPage: ($) => {
      const { page, pageCount } = getDataTablePage($.props, $.model);
      const patch = { page: Math.min(pageCount - 1, page + 1) };
      return $.evolve(patch).emit(...queryEvents($.props, $.model, patch));
    },
    ClickedRowAction: ($, request) =>
      $.props.actions?.some(({ id }) => id === request.actionId) &&
      $.props.rows.some(
        ({ id, hiddenActions }) =>
          id === request.rowId && !hiddenActions?.includes(request.actionId),
      )
        ? $.emit(DataTableEvents.RequestedRowAction(request))
        : $.model,
    UpdatedFilter: ($, { columnId, value }) => {
      if (!$.props.columns.some(({ id }) => id === columnId)) return $.model;
      const { operator } = getDataTableFilter($.model, columnId);
      const filters = { ...$.model.filters, [columnId]: { operator, value } };
      const patch = { filters, page: 0 };
      return $.evolve(patch).emit(...queryEvents($.props, $.model, patch));
    },
    PickedFilterOperator: ($, { columnId, operator }) => {
      if (!$.props.columns.some(({ id }) => id === columnId)) return $.model;
      const filters = {
        ...$.model.filters,
        [columnId]: {
          operator,
          value: getDataTableFilter($.model, columnId).value,
        },
      };
      const patch = { filters, page: 0 };
      return $.evolve(patch).emit(...queryEvents($.props, $.model, patch));
    },
    ToggledColumn: ($, { columnId }) =>
      $.props.columns.some(({ id }) => id === columnId) &&
      ($.model.hidden.includes(columnId) ||
        getVisibleColumns($.props, $.model).length > 1)
        ? $.evolve({ hidden: toggle($.model.hidden, columnId), page: 0 })
        : $.model,
    ToggledGroup: ($, { columnId }) =>
      $.props.features?.groups?.some(({ id }) => id === columnId)
        ? $.evolve({
            groups: toggle($.model.groups, columnId),
            collapsed: [],
            page: 0,
          })
        : $.model,
    ToggledGroupRows: ($, { groupKey }) =>
      $.evolve({ collapsed: toggle($.model.collapsed, groupKey) }),
    ClickedView: ($, { view }) =>
      $.props.features?.gallery ? $.evolve({ view, popup: null }) : $.model,
    RequestedOpenPopover: ($, { id }) => $.evolve({ popup: id }),
    RequestedClosePopover: ($, { id }) =>
      $.model.popup === id ? $.evolve({ popup: null }) : $.model,
    ToggledRow: ($, { rowId }) =>
      $.props.features?.selection && $.props.rows.some(({ id }) => id === rowId)
        ? $.evolve({ selected: toggle($.model.selected, rowId) })
        : $.model,
    ToggledPage: ($) => {
      if (!$.props.features?.selection) return $.model;
      const ids = getDataTablePage($.props, $.model).rows.map(({ id }) => id);
      const selected = $.model.selected;
      return $.evolve({
        selected: ids.every((id) => selected.includes(id))
          ? selected.filter((id) => !ids.includes(id))
          : [...new Set([...selected, ...ids])],
      });
    },
    ClickedBulkAction: ($, { actionId }) => {
      const rowIds = $.props.rows
        .filter(
          ({ id, hiddenActions }) =>
            $.model.selected.includes(id) && !hiddenActions?.includes(actionId),
        )
        .map(({ id }) => id);
      return rowIds.length &&
        $.props.features?.bulkActions?.some(({ id }) => id === actionId)
        ? $.emit(DataTableEvents.RequestedBulkAction({ actionId, rowIds }))
        : $.model;
    },
    ClickedGroupAction: ($, request) =>
      $.props.features?.groupActions?.some(({ id }) => id === request.actionId)
        ? $.emit(DataTableEvents.RequestedGroupAction(request))
        : $.model,
    ClickedOwnerAction: ($, request) => {
      const row = $.props.rows.find(({ id }) => id === request.rowId);
      if (
        !row ||
        !$.props.features?.ownerActions?.some(
          ({ id }) => id === request.actionId,
        )
      )
        return $.model;
      return $.emit(
        DataTableEvents.RequestedOwnerAction({
          ...request,
          owner: getDataTableCellText(row, "owner"),
        }),
      );
    },
    ClickedRow: ($, request) =>
      $.props.features?.rowActivation &&
      $.props.rows.some(({ id }) => id === request.rowId)
        ? $.emit(DataTableEvents.ActivatedRow(request))
        : $.model,
    MovedMember: ($, { rowId, memberId, added }) => {
      const row = getRows($.props, $.model).find(({ id }) => id === rowId);
      if (!row || !$.props.features?.members?.some(({ id }) => id === memberId))
        return $.model;
      const members = row.members ?? [];
      const next = added
        ? [...new Set([...members, memberId])]
        : members.filter((id) => id !== memberId);
      return $.evolve({ members: { ...$.model.members, [rowId]: next } });
    },
    DroppedRow: ($, { rowId, targetId }) => {
      if (
        !$.props.features?.reordering ||
        getSort($.props, $.model) ||
        rowId === targetId
      )
        return $.model;
      const rows = getRows($.props, $.model);
      const from = rows.findIndex(({ id }) => id === rowId);
      const to = rows.findIndex(({ id }) => id === targetId);
      if (from < 0 || to < 0) return $.model;
      const fields = getGroupFields($.props, $.model);
      if (
        fields.some(
          ({ id }) => getCell(rows[from]!, id) !== getCell(rows[to]!, id),
        )
      )
        return $.model;
      const order = rows.map(({ id }) => id);
      order.splice(from, 1);
      order.splice(to, 0, rowId);
      return $.evolve({ order }).emit(
        DataTableEvents.ReorderedRows({ rowIds: order }),
      );
    },
    DroppedInGroup: ($, request) => {
      const { rowId, columnId, value } = request;
      const group = getGroupFields($.props, $.model).find(
        ({ id }) => id === columnId,
      );
      const row = getRows($.props, $.model).find(({ id }) => id === rowId);
      if (
        !group?.movable ||
        !row ||
        getCell(row, columnId) === value ||
        !group.values.some(({ id }) => id === value)
      )
        return $.model;
      // Group moves are requests: the caller owns status and may refuse the move.
      return $.emit(DataTableEvents.MovedToGroup(request));
    },
    ClickedExport: ($, { format }) =>
      $.props.features?.exportName
        ? $.emit(
            DataTableEvents.RequestedExport({
              format,
              name: $.props.features.exportName,
              content: serializeDataTableExport($.props, $.model, format),
            }),
          )
        : $.model,
  }),
};

export const getDataTableCellText = (row: typeof Row.Type, columnId: string) =>
  String(getCell(row, columnId) ?? "");
