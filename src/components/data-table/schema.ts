import { DateTime, Option, Predicate, Schema, Struct, Tuple } from "effect";
import type { createLucideIcon } from "@/lib/lucide-effect";
import { tableClasses } from "./classes";
import { ColumnFilter, TextFilterOperator } from "@/lib/query";

export const defaultDataTableListDisplay = "list";

const TableClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(tableClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "TableClassesOverrides" });

export type TableClassesOverrides = typeof TableClassesOverridesSchema.Type;

export const DataTableCommonPropsSchema = Schema.Struct({
  classes: Schema.optional(TableClassesOverridesSchema),
  className: Schema.optionalKey(Schema.String),
  locale: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DataTableCommonProps" });

export type DataTableCommonProps = typeof DataTableCommonPropsSchema.Type;

export const DataTableSortSchema = Schema.Struct({
  id: Schema.NonEmptyString,
  direction: Schema.Literals(["asc", "desc"]),
}).annotate({ identifier: "DataTableSort" });

const queryFields = {
  page: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  pageSize: Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 100 })),
  globalFilter: Schema.optional(Schema.String),
  sort: Schema.optional(Schema.Array(DataTableSortSchema)),
  filters: Schema.optional(Schema.Array(ColumnFilter)),
};
export const DataTableQuerySchema = Schema.Struct(queryFields).annotate({
  identifier: "DataTableQuery",
});
export type DataTablePublicState = typeof DataTableQuerySchema.Type;

const PageSizes = Schema.NonEmptyArray(
  Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: 100 })),
);

export const DataTableCommonFeaturesSchema = Schema.Struct({
  search: Schema.optionalKey(Schema.Boolean),
  filtering: Schema.optionalKey(Schema.Boolean),
  sorting: Schema.optionalKey(Schema.Boolean),
  columnVisibility: Schema.optionalKey(Schema.Boolean),
});
export type DataTableCommonFeatures = typeof DataTableCommonFeaturesSchema.Type;

const PaginationSchema = Schema.Union([
  Schema.Struct({
    mode: Schema.optionalKey(Schema.Literal("client")),
    pageSizes: Schema.optionalKey(PageSizes),
  }).annotate({ identifier: "DataTableClientPagination" }),
  Schema.Struct({
    mode: Schema.Literal("server"),
    rowCount: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
    pageSizes: Schema.optionalKey(PageSizes),
  }).annotate({ identifier: "DataTableServerPagination" }),
]);

export const DataTableItemSchema = Schema.Struct({
  value: Schema.NonEmptyString,
  label: Schema.String,
  imageSrc: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DataTableItem" });

type TableIcon = ReturnType<typeof createLucideIcon>;
const TableIconSchema = Schema.declare((value): value is TableIcon =>
  Predicate.isFunction(value),
).annotate({ identifier: "DataTableIcon" });

export const DataTableReferenceSchema = Schema.Struct({
  label: Schema.String,
  description: Schema.optionalKey(Schema.String),
  imageSrc: Schema.optionalKey(Schema.NullOr(Schema.String)),
}).annotate({ identifier: "DataTableReference" });

const CalendarDate = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/),
  Schema.makeFilter((value) =>
    Option.exists(
      DateTime.make(value),
      (date) => DateTime.formatIsoDateUtc(date) === value,
    ),
  ),
).annotate({ identifier: "DataTableCalendarDate" });

export const isCalendarDate = Schema.is(CalendarDate);
const InstantString = Schema.String.check(
  Schema.isPattern(
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/,
  ),
  Schema.makeFilter((value) => isCalendarDate(value.slice(0, 10))),
).annotate({ identifier: "DataTableInstantString" });

export const DataTableDateInputSchema = Schema.Union([
  Schema.Date,
  Schema.Int,
  CalendarDate,
  InstantString,
]).annotate({ identifier: "DataTableDateInput" });

const DateStyle = Schema.Literals(["full", "long", "medium", "short"]);
export const DataTableDateFormatSchema = Schema.Struct({
  locale: Schema.optionalKey(Schema.String),
  timeZone: Schema.optionalKey(Schema.String),
  dateStyle: Schema.optionalKey(DateStyle),
  exportFormat: Schema.optionalKey(Schema.Literals(["iso", "formatted"])),
}).annotate({ identifier: "DataTableDateFormat" });
export const DataTableDateTimeFormatSchema = Schema.Struct({
  ...DataTableDateFormatSchema.fields,
  timeStyle: Schema.optionalKey(DateStyle),
  hour12: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "DataTableDateTimeFormat" });
export type DataTableDateFormat = typeof DataTableDateFormatSchema.Type;
export type DataTableDateTimeFormat = typeof DataTableDateTimeFormatSchema.Type;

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

const DataTableRowActionSchema = Schema.Struct({
  ...DataTableActionSchema.fields,
  icon: Schema.optionalKey(TableIconSchema),
}).annotate({ identifier: "DataTableRowAction" });
export type DataTableRowAction = typeof DataTableRowActionSchema.Type;

export const DataTableRowSchema = Schema.Struct({
  id: Schema.NonEmptyString,
  label: Schema.String,
  cells: Schema.Record(Schema.String, DataTableCellValueSchema),
  actions: Schema.optionalKey(Schema.Array(DataTableRowActionSchema)),
  primaryActionId: Schema.optionalKey(Schema.String),
  groups: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.Array(Schema.String)),
  ),
  selectable: Schema.optionalKey(Schema.Boolean),
  disabledColumnIds: Schema.optionalKey(Schema.Array(Schema.String)),
}).annotate({ identifier: "DataTableRow" });

const column = {
  id: Schema.NonEmptyString,
  headerName: Schema.String,
  sortable: Schema.optionalKey(Schema.Boolean),
  hideable: Schema.optionalKey(Schema.Boolean),
  export: Schema.optionalKey(Schema.Boolean),
  width: Schema.optionalKey(Schema.Number),
  minWidth: Schema.optionalKey(Schema.Number),
  maxWidth: Schema.optionalKey(Schema.Number),
  resizable: Schema.optionalKey(Schema.Boolean),
  truncate: Schema.optionalKey(Schema.Boolean),
  searchable: Schema.optionalKey(Schema.Boolean),
  filterable: Schema.optionalKey(Schema.Boolean),
  emptyLabel: Schema.optionalKey(Schema.String),
  nulls: Schema.optionalKey(Schema.Literals(["first", "last"])),
};

const DataTableBadgeOptionSchema = Schema.Struct({
  value: Schema.NonEmptyString,
  label: Schema.optionalKey(Schema.String),
  variant: Schema.optionalKey(
    Schema.Literals([
      "default",
      "secondary",
      "outline",
      "destructive",
      "success",
      "info",
      "muted",
    ]),
  ),
}).annotate({ identifier: "DataTableBadgeOption" });

export type DataTableBadgeOption = typeof DataTableBadgeOptionSchema.Type;

const DataTableBadgeOptionsSchema = Schema.Struct({
  options: Schema.optionalKey(
    Schema.Array(
      DataTableBadgeOptionSchema.mapFields((fields) => ({
        ...fields,
        icon: Schema.optionalKey(TableIconSchema),
      })),
    ),
  ),
}).annotate({ identifier: "DataTableBadgeOptions" });

export type DataTableBadgeOptions = typeof DataTableBadgeOptionsSchema.Type;

const DataTableReferenceImageVariantSchema = Schema.Literals([
  "circle",
  "square",
  "none",
]).annotate({ identifier: "DataTableReferenceImageVariant" });

export type DataTableReferenceImageVariant =
  typeof DataTableReferenceImageVariantSchema.Type;

const DataTableFieldSchema = Schema.Union([
  Schema.Struct({
    ...column,
    type: Schema.Literal("text"),
    display: Schema.optionalKey(Schema.Literal("badge")),
    typeOptions: Schema.optionalKey(DataTableBadgeOptionsSchema),
  }),
  Schema.Struct({
    ...column,
    type: Schema.Literal("number"),
    typeOptions: Schema.optionalKey(
      Schema.Struct({
        locale: Schema.optionalKey(Schema.String),
        format: Schema.optionalKey(Schema.Literal("bytes")),
        style: Schema.optionalKey(
          Schema.Literals(["decimal", "percent", "currency", "unit"]),
        ),
        currency: Schema.optionalKey(Schema.String),
        unit: Schema.optionalKey(Schema.String),
        notation: Schema.optionalKey(
          Schema.Literals(["standard", "scientific", "engineering", "compact"]),
        ),
        minimumFractionDigits: Schema.optionalKey(
          Schema.Int.check(Schema.isBetween({ minimum: 0, maximum: 20 })),
        ),
        maximumFractionDigits: Schema.optionalKey(
          Schema.Int.check(Schema.isBetween({ minimum: 0, maximum: 20 })),
        ),
        exportFormat: Schema.optionalKey(Schema.Literals(["raw", "formatted"])),
      }).annotate({ identifier: "DataTableNumberFormat" }),
    ),
  }),
  Schema.Struct({
    ...column,
    type: Schema.Literal("reference"),
    typeOptions: Schema.optionalKey(
      Schema.Struct({
        imageVariant: Schema.optionalKey(DataTableReferenceImageVariantSchema),
        appearance: Schema.optionalKey(Schema.Literal("resource")),
        fallbackIcons: Schema.optionalKey(
          Schema.Record(Schema.String, TableIconSchema),
        ),
      }).annotate({ identifier: "DataTableReferenceOptions" }),
    ),
  }),
  Schema.Struct({
    ...column,
    type: Schema.Literal("date"),
    typeOptions: Schema.optionalKey(DataTableDateFormatSchema),
  }),
  Schema.Struct({
    ...column,
    type: Schema.Literal("dateTime"),
    typeOptions: Schema.optionalKey(DataTableDateTimeFormatSchema),
  }),
  Schema.Struct({
    ...column,
    type: Schema.Literal("boolean"),
    editable: Schema.optionalKey(Schema.Boolean),
    typeOptions: Schema.optionalKey(
      Schema.Struct({
        trueLabel: Schema.optionalKey(Schema.String),
        falseLabel: Schema.optionalKey(Schema.String),
        exportFormat: Schema.optionalKey(Schema.Literals(["raw", "formatted"])),
      }).annotate({ identifier: "DataTableBooleanFormat" }),
    ),
  }),
  Schema.Struct({
    ...column,
    type: Schema.Literal("list"),
    filterOptions: Schema.optionalKey(Schema.Array(DataTableItemSchema)),
    options: Schema.optionalKey(Schema.Array(DataTableItemSchema)),
    allowRemove: Schema.optionalKey(Schema.Boolean),
    itemActions: Schema.optionalKey(Schema.Array(DataTableActionSchema)),
    directItemAction: Schema.optionalKey(Schema.Boolean),
    itemActionIcons: Schema.optionalKey(
      Schema.Record(Schema.String, TableIconSchema),
    ),
    display: Schema.optionalKey(Schema.Literals(["list", "icon", "badge"])),
    typeOptions: Schema.optionalKey(DataTableBadgeOptionsSchema),
    visibleCount: Schema.optionalKey(
      Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
    ),
    actionsLabel: Schema.optionalKey(Schema.String),
    manageLabel: Schema.optionalKey(Schema.String),
  }),
]).annotate({ identifier: "DataTableField" });

export const DataTableColumnSchema = DataTableFieldSchema.mapMembers(
  Tuple.map(
    Schema.fieldsAssign({
      fields: Schema.optionalKey(Schema.Array(DataTableFieldSchema)),
    }),
  ),
).annotate({ identifier: "DataTableColumn" });

export const DataTableLabelsSchema = Schema.Struct({
  actions: Schema.optionalKey(Schema.String),
  addItem: Schema.optionalKey(Schema.String),
  listDetails: Schema.optionalKey(Schema.String),
  empty: Schema.optionalKey(Schema.String),
  emptyDescription: Schema.optionalKey(Schema.String),
  noMatchesDescription: Schema.optionalKey(Schema.String),
  errorTitle: Schema.optionalKey(Schema.String),
  retry: Schema.optionalKey(Schema.String),
  filters: Schema.optionalKey(Schema.String),
  filtersClear: Schema.optionalKey(Schema.String),
  filterColumn: Schema.optionalKey(Schema.String),
  filterClear: Schema.optionalKey(Schema.String),
  filterApply: Schema.optionalKey(Schema.String),
  filterApplied: Schema.optionalKey(Schema.String),
  filterValue: Schema.optionalKey(Schema.String),
  filterOperator: Schema.optionalKey(Schema.String),
  filterContains: Schema.optionalKey(Schema.String),
  filterEquals: Schema.optionalKey(Schema.String),
  filterStartsWith: Schema.optionalKey(Schema.String),
  filterEndsWith: Schema.optionalKey(Schema.String),
  filterMin: Schema.optionalKey(Schema.String),
  filterMax: Schema.optionalKey(Schema.String),
  filterFrom: Schema.optionalKey(Schema.String),
  filterTo: Schema.optionalKey(Schema.String),
  filterTrue: Schema.optionalKey(Schema.String),
  filterFalse: Schema.optionalKey(Schema.String),
  filterInvalid: Schema.optionalKey(Schema.String),
  columns: Schema.optionalKey(Schema.String),
  sortBy: Schema.optionalKey(Schema.String),
  hideColumn: Schema.optionalKey(Schema.String),
  loading: Schema.optionalKey(Schema.String),
  updating: Schema.optionalKey(Schema.String),
  removeItem: Schema.optionalKey(Schema.String),
  search: Schema.optionalKey(Schema.String),
  searchClear: Schema.optionalKey(Schema.String),
  selectAllRows: Schema.optionalKey(Schema.String),
  selectRow: Schema.optionalKey(Schema.String),
  selected: Schema.optionalKey(Schema.String),
  sortAsc: Schema.optionalKey(Schema.String),
  sortDesc: Schema.optionalKey(Schema.String),
  sortClear: Schema.optionalKey(Schema.String),
  view: Schema.optionalKey(Schema.String),
  tableView: Schema.optionalKey(Schema.String),
  galleryView: Schema.optionalKey(Schema.String),
  groupBy: Schema.optionalKey(Schema.String),
  export: Schema.optionalKey(Schema.String),
  exportFailed: Schema.optionalKey(Schema.String),
  moveUp: Schema.optionalKey(Schema.String),
  moveDown: Schema.optionalKey(Schema.String),
  reorder: Schema.optionalKey(Schema.String),
  refresh: Schema.optionalKey(Schema.String),
  resize: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DataTableLabels" });

export const DataTableViewSchema = Schema.Literals(["table", "gallery"]);
export const DataTablePreferencesSchema = Schema.Struct({
  columnVisibility: Schema.Record(Schema.String, Schema.Boolean),
  columnSizing: Schema.Record(Schema.String, Schema.Finite),
  grouping: Schema.optionalKey(Schema.Array(Schema.String)),
  view: DataTableViewSchema,
}).annotate({ identifier: "DataTablePersistedUiState" });

const GroupField = Schema.Struct({
  id: Schema.NonEmptyString,
  label: Schema.String,
  actionsLabel: Schema.optionalKey(Schema.String),
  groups: Schema.optionalKey(
    Schema.Array(
      Schema.Struct({
        id: Schema.String,
        label: Schema.String,
        empty: Schema.optionalKey(Schema.String),
      }).annotate({ identifier: "DataTableGroupLabel" }),
    ),
  ),
  actions: Schema.optionalKey(Schema.Array(DataTableActionSchema)),
  movable: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "DataTableGroupField" });

export const DataTableStatusSchema = Schema.Struct({
  loading: Schema.optionalKey(Schema.Boolean),
  /** Estimated visible rows for the initial skeleton. Defaults to 3. */
  estimatedRows: Schema.optionalKey(
    Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  ),
  empty: Schema.optionalKey(Schema.String),
  emptyDescription: Schema.optionalKey(Schema.String),
  error: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DataTableStatus" });

export const DataTableHtmlStatusSchema = DataTableStatusSchema.mapFields(
  (fields) => ({
    ...fields,
    emptyIcon: Schema.optionalKey(Schema.NullOr(TableIconSchema)),
    showEmptyContent: Schema.optionalKey(Schema.Boolean),
  }),
).annotate({ identifier: "DataTableHtmlStatus" });

export const DataTablePropsSchema = Schema.Struct({
  ...DataTableCommonPropsSchema.fields,
  label: Schema.String,
  rowData: Schema.Array(DataTableRowSchema),
  rowActivation: Schema.optionalKey(Schema.Boolean),
  columnDefs: Schema.Array(DataTableColumnSchema),
  status: Schema.optionalKey(DataTableStatusSchema),
  sort: Schema.optionalKey(Schema.Array(DataTableSortSchema)),
  sortMode: Schema.optionalKey(Schema.Literals(["client", "server"])),
  search: Schema.optionalKey(Schema.Boolean),
  columnFilters: Schema.optionalKey(Schema.Boolean),
  state: Schema.optionalKey(DataTableQuerySchema),
  features: Schema.optionalKey(
    Schema.Struct({
      ...DataTableCommonFeaturesSchema.fields,
      pagination: Schema.optionalKey(
        Schema.Union([Schema.Literal(false), PaginationSchema]),
      ),
      grouping: Schema.optionalKey(
        Schema.Struct({
          initial: Schema.optionalKey(Schema.Array(Schema.String)),
          fields: Schema.Array(GroupField),
        }).annotate({ identifier: "DataTableGrouping" }),
      ),
      gallery: Schema.optionalKey(
        Schema.Struct({
          name: Schema.String,
          description: Schema.optionalKey(Schema.String),
          image: Schema.optionalKey(Schema.String),
          tags: Schema.optionalKey(Schema.Array(Schema.String)),
        }).annotate({ identifier: "DataTableGallery" }),
      ),
      reordering: Schema.optionalKey(Schema.Boolean),
      // Reserve the actions column even before rows are available.
      rowActions: Schema.optionalKey(Schema.Boolean),
      export: Schema.optionalKey(
        Schema.Struct({
          baseName: Schema.String,
          scope: Schema.optionalKey(
            Schema.Literals(["filteredRows", "currentPage"]),
          ),
          builtIn: Schema.optionalKey(Schema.Boolean),
          actions: Schema.optionalKey(Schema.Array(DataTableActionSchema)),
          pending: Schema.optionalKey(Schema.Boolean),
          failed: Schema.optionalKey(Schema.Boolean),
        }).annotate({ identifier: "DataTableExport" }),
      ),
      refresh: Schema.optionalKey(Schema.Boolean),
      virtualization: Schema.optionalKey(
        Schema.Union([
          Schema.Boolean,
          Schema.Struct({
            scroll: Schema.optionalKey(
              Schema.Literals(["table", "internal", "page"]),
            ),
            height: Schema.optionalKey(
              Schema.Int.check(Schema.isGreaterThan(0)),
            ),
            estimateRowHeight: Schema.optionalKey(
              Schema.Int.check(Schema.isGreaterThan(0)),
            ),
            overscan: Schema.optionalKey(
              Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
            ),
          }).annotate({ identifier: "DataTableVirtualization" }),
        ]),
      ),
    }).annotate({ identifier: "DataTableHtmlFeatures" }),
  ),
  initialState: Schema.optionalKey(
    Schema.Struct({
      ...queryFields,
      page: Schema.optional(queryFields.page),
      pageSize: Schema.optional(queryFields.pageSize),
      columnVisibility: Schema.optionalKey(
        Schema.Record(Schema.String, Schema.Boolean),
      ),
      view: Schema.optionalKey(DataTableViewSchema),
    }).annotate({ identifier: "DataTableInitialQuery" }),
  ),
  pagination: Schema.optionalKey(PaginationSchema),
  selection: Schema.optionalKey(
    Schema.Struct({
      selectedRowIds: Schema.optionalKey(Schema.Array(Schema.String)),
      bulkActionsLabel: Schema.optionalKey(Schema.String),
      bulkActions: Schema.optionalKey(Schema.Array(DataTableActionSchema)),
    }),
  ),
  messages: Schema.optionalKey(
    Schema.Record(Schema.String, DataTableLabelsSchema),
  ),
}).annotate({ identifier: "DataTableProps" });

export const DataTableFilterDraftSchema = Schema.Struct({
  id: Schema.String,
  primary: Schema.String,
  secondary: Schema.String,
  operator: TextFilterOperator,
  values: Schema.Array(Schema.String),
}).annotate({ identifier: "DataTableFilterDraft" });

export type DataTableProps = typeof DataTablePropsSchema.Type;
export type DataTableRow = typeof DataTableRowSchema.Type;
export type DataTableColumn = typeof DataTableColumnSchema.Type;
export type DataTableAction = typeof DataTableActionSchema.Type;
export type DataTableCellValue = typeof DataTableCellValueSchema.Type;
export type DataTableSort = typeof DataTableSortSchema.Type;
