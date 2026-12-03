import { Schema } from "effect";

export const DataTableCommonPropsSchema = Schema.Struct({
  className: Schema.optionalKey(Schema.String),
  locale: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DataTableCommonProps" });

export type DataTableCommonProps = typeof DataTableCommonPropsSchema.Type;

export const DataTableSortSchema = Schema.Struct({
  id: Schema.NonEmptyString,
  direction: Schema.Literals(["asc", "desc"]),
}).annotate({ identifier: "DataTableSort" });

export const DataTableItemSchema = Schema.Struct({
  value: Schema.NonEmptyString,
  label: Schema.String,
}).annotate({ identifier: "DataTableItem" });

export const DataTableReferenceSchema = Schema.Struct({
  label: Schema.String,
  description: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DataTableReference" });

export const DataTableCellValueSchema = Schema.NullOr(
  Schema.Union([
    Schema.String,
    Schema.Boolean,
    Schema.Finite,
    Schema.Array(DataTableItemSchema),
    DataTableReferenceSchema,
  ]),
).annotate({ identifier: "DataTableCellValue" });

export const DataTableActionSchema = Schema.Struct({
  id: Schema.NonEmptyString,
  name: Schema.String,
  variant: Schema.optionalKey(Schema.Literals(["default", "destructive"])),
  disabled: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "DataTableAction" });

export const DataTableRowSchema = Schema.Struct({
  id: Schema.NonEmptyString,
  label: Schema.String,
  cells: Schema.Record(Schema.String, DataTableCellValueSchema),
  actions: Schema.optionalKey(Schema.Array(DataTableActionSchema)),
  selectable: Schema.optionalKey(Schema.Boolean),
  disabledColumnIds: Schema.optionalKey(Schema.Array(Schema.String)),
}).annotate({ identifier: "DataTableRow" });

const column = {
  id: Schema.NonEmptyString,
  headerName: Schema.String,
  sortable: Schema.optionalKey(Schema.Boolean),
  emptyLabel: Schema.optionalKey(Schema.String),
  nulls: Schema.optionalKey(Schema.Literals(["first", "last"])),
};

export const DataTableColumnSchema = Schema.Union([
  Schema.Struct({ ...column, type: Schema.Literal("text") }),
  Schema.Struct({ ...column, type: Schema.Literal("number") }),
  Schema.Struct({ ...column, type: Schema.Literal("reference") }),
  Schema.Struct({
    ...column,
    type: Schema.Literal("boolean"),
    editable: Schema.optionalKey(Schema.Boolean),
  }),
  Schema.Struct({
    ...column,
    type: Schema.Literal("list"),
    options: Schema.optionalKey(Schema.Array(DataTableItemSchema)),
    allowRemove: Schema.optionalKey(Schema.Boolean),
  }),
]).annotate({ identifier: "DataTableColumn" });

export const DataTableLabelsSchema = Schema.Struct({
  actions: Schema.optionalKey(Schema.String),
  addItem: Schema.optionalKey(Schema.String),
  empty: Schema.optionalKey(Schema.String),
  loading: Schema.optionalKey(Schema.String),
  removeItem: Schema.optionalKey(Schema.String),
  selectAllRows: Schema.optionalKey(Schema.String),
  selectRow: Schema.optionalKey(Schema.String),
  selected: Schema.optionalKey(Schema.String),
  sortAsc: Schema.optionalKey(Schema.String),
  sortDesc: Schema.optionalKey(Schema.String),
  sortClear: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DataTableLabels" });

export const DataTablePropsSchema = Schema.Struct({
  ...DataTableCommonPropsSchema.fields,
  label: Schema.String,
  rowData: Schema.Array(DataTableRowSchema),
  columnDefs: Schema.Array(DataTableColumnSchema),
  status: Schema.optionalKey(
    Schema.Struct({
      loading: Schema.optionalKey(Schema.Boolean),
      empty: Schema.optionalKey(Schema.String),
      error: Schema.optionalKey(Schema.String),
    }),
  ),
  sort: Schema.optionalKey(Schema.Array(DataTableSortSchema)),
  sortMode: Schema.optionalKey(Schema.Literals(["client", "server"])),
  selection: Schema.optionalKey(
    Schema.Struct({
      selectedRowIds: Schema.Array(Schema.String),
      bulkActions: Schema.optionalKey(Schema.Array(DataTableActionSchema)),
    }),
  ),
  messages: Schema.optionalKey(
    Schema.Record(Schema.String, DataTableLabelsSchema),
  ),
}).annotate({ identifier: "DataTableProps" });

export type DataTableProps = typeof DataTablePropsSchema.Type;
export type DataTableRow = typeof DataTableRowSchema.Type;
export type DataTableColumn = typeof DataTableColumnSchema.Type;
export type DataTableAction = typeof DataTableActionSchema.Type;
export type DataTableCellValue = typeof DataTableCellValueSchema.Type;
export type DataTableSort = typeof DataTableSortSchema.Type;
