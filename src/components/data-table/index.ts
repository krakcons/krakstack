import { DateTime, Effect, Option, Redacted, Schema, Stream } from "effect";
import { Csv } from "effect/encoding";
import { Command, Component, Subscription, UiSchema } from "effect/ui";
import {
  ColumnFilter,
  DEFAULT_PAGE_SIZE,
  TextFilterOperator,
} from "@/lib/query";
import { defaultPageSizes } from "../pagination/index";
import {
  DataTableItemSchema,
  DataTableDateInputSchema,
  isCalendarDate,
  DataTableFilterDraftSchema,
  DataTablePropsSchema,
  DataTablePreferencesSchema,
  DataTableViewSchema,
  DataTableQuerySchema,
  DataTableReferenceSchema,
  DataTableSortSchema,
  type DataTableCellValue,
  type DataTableColumn,
  type DataTableDateTimeFormat,
  type DataTableLabelsSchema,
  type DataTableProps,
  type DataTablePublicState,
  type DataTableRow,
  type DataTableSort,
  type DataTableBadgeOption,
} from "./schema";

type Labels = Required<typeof DataTableLabelsSchema.Type>;

export const defaultMessages = {
  en: {
    actions: "Actions",
    addItem: "Add item...",
    listDetails: "View all items",
    empty: "No results found",
    emptyDescription: "New items will appear here.",
    noMatchesDescription: "Try a different search or adjust your filters.",
    errorTitle: "Unable to load results",
    retry: "Try again",
    filters: "Filters",
    filtersClear: "Clear all filters",
    filterColumn: "Column",
    filterClear: "Clear filter",
    filterApply: "Apply filter",
    filterApplied: "Filter applied",
    filterValue: "Value",
    filterOperator: "Operator",
    filterContains: "Contains",
    filterEquals: "Equals",
    filterStartsWith: "Starts with",
    filterEndsWith: "Ends with",
    filterMin: "Minimum",
    filterMax: "Maximum",
    filterFrom: "From (UTC)",
    filterTo: "To (UTC)",
    filterTrue: "True",
    filterFalse: "False",
    filterInvalid: "Enter a valid filter. Ranges must be in ascending order.",
    columns: "Columns",
    sortBy: "Sort by",
    hideColumn: "Hide column",
    loading: "Loading...",
    updating: "Updating…",
    removeItem: "Remove",
    search: "Search",
    searchClear: "Clear search",
    selectAllRows: "Select all rows on this page",
    selectRow: "Select row",
    selected: "Selected",
    sortAsc: "Ascending",
    sortDesc: "Descending",
    sortClear: "Clear sorting",
    view: "View",
    tableView: "Table",
    galleryView: "Gallery",
    groupBy: "Group by",
    export: "Export",
    exportFailed: "Export failed. Please try again.",
    refresh: "Refresh",
    moveUp: "Move up",
    moveDown: "Move down",
    reorder: "Drag to reorder",
    resize: "Resize column",
  },
  fr: {
    actions: "Actions",
    addItem: "Ajouter un élément...",
    listDetails: "Afficher tous les éléments",
    empty: "Aucun résultat",
    emptyDescription: "Les nouveaux éléments s’afficheront ici.",
    noMatchesDescription: "Modifiez votre recherche ou ajustez vos filtres.",
    errorTitle: "Impossible de charger les résultats",
    retry: "Réessayer",
    filters: "Filtres",
    filtersClear: "Effacer tous les filtres",
    filterColumn: "Colonne",
    filterClear: "Effacer le filtre",
    filterApply: "Appliquer le filtre",
    filterApplied: "Filtre appliqué",
    filterValue: "Valeur",
    filterOperator: "Opérateur",
    filterContains: "Contient",
    filterEquals: "Égal à",
    filterStartsWith: "Commence par",
    filterEndsWith: "Se termine par",
    filterMin: "Minimum",
    filterMax: "Maximum",
    filterFrom: "Du (UTC)",
    filterTo: "Au (UTC)",
    filterTrue: "Vrai",
    filterFalse: "Faux",
    filterInvalid:
      "Saisissez un filtre valide. Les bornes doivent être dans l’ordre croissant.",
    columns: "Colonnes",
    sortBy: "Trier par",
    hideColumn: "Masquer la colonne",
    loading: "Chargement...",
    updating: "Mise à jour…",
    removeItem: "Retirer",
    search: "Rechercher",
    searchClear: "Effacer la recherche",
    selectAllRows: "Sélectionner toutes les lignes de cette page",
    selectRow: "Sélectionner la ligne",
    selected: "Sélectionnés",
    sortAsc: "Croissant",
    sortDesc: "Décroissant",
    sortClear: "Effacer le tri",
    view: "Affichage",
    tableView: "Tableau",
    galleryView: "Galerie",
    groupBy: "Grouper par",
    export: "Exporter",
    exportFailed: "L’exportation a échoué. Veuillez réessayer.",
    refresh: "Rafraîchir",
    moveUp: "Déplacer vers le haut",
    moveDown: "Déplacer vers le bas",
    reorder: "Glisser pour réorganiser",
    resize: "Redimensionner la colonne",
  },
} satisfies Record<"en" | "fr", Labels>;

export const htmlDataTableMessages = (
  locale: string,
  messages: DataTableProps["messages"],
): Labels => {
  const base = locale.split("-")[0] ?? "en";
  return {
    ...defaultMessages[base === "fr" ? "fr" : "en"],
    ...messages?.[base],
    ...messages?.[locale],
  };
};

export const compareTableText = (
  left: string,
  right: string,
  locale?: string,
) => left.localeCompare(right, locale, { numeric: true, sensitivity: "base" });

export const isTableText = Schema.is(Schema.String);
export const isTableNumber = Schema.is(Schema.Finite);
export const isTableBoolean = Schema.is(Schema.Boolean);
export const isTableReference = Schema.is(DataTableReferenceSchema);
export const isTableList = Schema.is(Schema.Array(DataTableItemSchema));

export const tableInitials = (label: string) =>
  label
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.slice(0, 1))
    .join("")
    .toLocaleUpperCase();

export const formatBytes = (bytes: number, locale: string) => {
  const [unit, scale] =
    bytes >= 1024 ** 2
      ? (["megabyte", 1024 ** 2] as const)
      : bytes >= 1024
        ? (["kilobyte", 1024] as const)
        : (["byte", 1] as const);
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit,
    maximumFractionDigits: 1,
  }).format(bytes / scale);
};

export const formatNumberValue = (
  value: number,
  options:
    | (Intl.NumberFormatOptions & { locale?: string; format?: "bytes" })
    | undefined,
  defaultLocale = "en",
) => {
  const { locale, format, ...intlOptions } = options ?? {};
  return format === "bytes"
    ? formatBytes(value, locale ?? defaultLocale)
    : new Intl.NumberFormat(locale ?? defaultLocale, intlOptions).format(value);
};

const tableBooleanLabel = (
  value: boolean,
  options: Extract<DataTableColumn, { type: "boolean" }>["typeOptions"],
) => (value ? options?.trueLabel : options?.falseLabel) ?? String(value);

type DateColumnType = "date" | "dateTime";
const decodeDateInput = Schema.decodeUnknownOption(DataTableDateInputSchema);

// Decode at the typed-column boundary while preserving the raw value for consumers.
// oxlint-disable-next-line anti-slop/no-unknown-parameters
export const resolveDate = (value: unknown, type: DateColumnType) =>
  Option.getOrUndefined(
    Option.flatMap(decodeDateInput(value), (input) => {
      const calendarOnly = isCalendarDate(input);
      if (calendarOnly && type === "dateTime") return Option.none();
      return Option.map(DateTime.make(input), (instant) => ({
        instant,
        calendarOnly,
      }));
    }),
  );

export const formatDateValue = (
  date: NonNullable<ReturnType<typeof resolveDate>>,
  column: {
    type: DateColumnType;
    typeOptions?: DataTableDateTimeFormat | undefined;
  },
  locale = "en",
) =>
  DateTime.format(date.instant, {
    locale: column.typeOptions?.locale ?? locale,
    timeZone: date.calendarOnly
      ? "UTC"
      : (column.typeOptions?.timeZone ?? "UTC"),
    dateStyle: column.typeOptions?.dateStyle ?? "medium",
    timeStyle:
      column.type === "dateTime"
        ? (column.typeOptions?.timeStyle ?? "short")
        : undefined,
    hour12: column.type === "dateTime" ? column.typeOptions?.hour12 : undefined,
  });

export const dateIsoValue = (
  date: NonNullable<ReturnType<typeof resolveDate>>,
) =>
  date.calendarOnly
    ? DateTime.formatIsoDateUtc(date.instant)
    : DateTime.formatIso(date.instant);

export const matchesDateFilter = (
  date: ReturnType<typeof resolveDate>,
  filter: Extract<ColumnFilter, { kind: "date" }>,
) => {
  if (!date) return false;
  const day = DateTime.formatIsoDateUtc(date.instant);
  return (
    (filter.from === undefined || day >= filter.from) &&
    (filter.to === undefined || day <= filter.to)
  );
};

export const matchesFilterText = (
  value: string,
  filter: Extract<ColumnFilter, { kind: "text" }>,
) => {
  const text = value.toLocaleLowerCase();
  const query = filter.value.toLocaleLowerCase();
  switch (filter.operator) {
    case "contains":
      return text.includes(query);
    case "equals":
      return text === query;
    case "startsWith":
      return text.startsWith(query);
    case "endsWith":
      return text.endsWith(query);
  }
};

export const tableFilterKind = (
  column: { type?: DataTableColumn["type"]; display?: string },
  hasOptions = false,
): ColumnFilter["kind"] =>
  hasOptions || column.type === "list" || column.display === "badge"
    ? "values"
    : column.type === "reference"
      ? "text"
      : column.type === "dateTime"
        ? "date"
        : (column.type ?? "text");

export const tableBadgeValue = <Value>(value: Value) =>
  isTableText(value) && value !== "" ? value : null;

type BadgeConfig<Option extends DataTableBadgeOption = DataTableBadgeOption> = {
  options?: readonly Option[];
};

export const tableBadge = <Value, Option extends DataTableBadgeOption>(
  input: Value,
  config?: BadgeConfig<Option>,
) => {
  const value = tableBadgeValue(input);
  if (value === null) return null;
  const option = config?.options?.find((option) => option.value === value);
  return {
    value,
    label: option?.label ?? value,
    variant: option?.variant ?? "secondary",
    option,
  };
};

export const tableBadgeFilterOptions = <Value>(
  values: Iterable<Value>,
  config?: BadgeConfig,
) => {
  const options = new Map(
    config?.options?.map(({ value, label }) => [value, label ?? value]),
  );
  for (const input of values) {
    const value = tableBadgeValue(input);
    if (value !== null && !options.has(value)) options.set(value, value);
  }
  return [...options].map(([value, label]) => ({ value, label }));
};

export const tableBadgeSearchText = <Value>(
  value: Value,
  config?: BadgeConfig,
) => {
  const badge = tableBadge(value, config);
  return badge ? `${badge.label} ${badge.value}` : "";
};

export const matchesTableFilter = <Value>(
  filter: ColumnFilter,
  value: Value,
  type: DataTableColumn["type"] | undefined,
  text: () => string,
  values: () => readonly string[],
) => {
  switch (filter.kind) {
    case "text":
      return matchesFilterText(text(), filter);
    case "number":
      return (
        isTableNumber(value) &&
        (filter.min === undefined || value >= filter.min) &&
        (filter.max === undefined || value <= filter.max)
      );
    case "boolean":
      return value === filter.value;
    case "values":
      return values().some((value) => filter.values.includes(value));
    case "date":
      return matchesDateFilter(
        resolveDate(value, type === "dateTime" ? "dateTime" : "date"),
        filter,
      );
  }
};

/** Resolve the same public field IDs as React without adding visible cells. */
export const tableDataColumns = (
  columns: readonly DataTableColumn[],
): readonly DataTableColumn[] =>
  columns.flatMap((column): readonly DataTableColumn[] =>
    column.fields?.length
      ? column.fields.map((field) => ({
          ...field,
          id: `${column.id}.${field.id}`,
          headerName: `${column.headerName} / ${field.headerName}`,
          sortable: column.sortable === false ? false : field.sortable,
          searchable: column.searchable === false ? false : field.searchable,
          filterable: column.filterable === false ? false : field.filterable,
          export: column.export === false ? false : field.export,
        }))
      : [column],
  );

export const tableFilterOptions = (
  rows: readonly DataTableRow[],
  columnId: string,
  locale: string,
) => {
  const options = new Map<string, typeof DataTableItemSchema.Type>();
  for (const row of rows) {
    const items = row.cells[columnId];
    if (isTableList(items)) {
      for (const item of items) options.set(item.value, item);
    }
  }
  return [...options.values()].sort((a, b) =>
    compareTableText(a.label, b.label, locale),
  );
};

export const filterTableColumns = (
  rows: readonly DataTableRow[],
  columns: readonly DataTableColumn[],
  filters: readonly ColumnFilter[],
) => {
  const byId = new Map(
    columns
      .filter(({ filterable }) => filterable !== false)
      .map((column) => [column.id, column]),
  );
  const active = filters.filter((filter) => {
    const column = byId.get(filter.id);
    return column && tableFilterKind(column) === filter.kind;
  });
  if (!active.length) return rows;
  return rows.filter((row) =>
    active.every((filter) => {
      const value = row.cells[filter.id];
      const column = byId.get(filter.id);
      return matchesTableFilter(
        filter,
        value,
        column?.type,
        () =>
          isTableText(value)
            ? value
            : isTableReference(value)
              ? `${value.label} ${value.description ?? ""}`.trim()
              : "",
        () => {
          if (column?.type === "text" && column.display === "badge") {
            const key = tableBadgeValue(value);
            return key === null ? [] : [key];
          }
          return isTableList(value) ? value.map(({ value }) => value) : [];
        },
      );
    }),
  );
};

const columnValue = (
  column: DataTableColumn,
  value: DataTableCellValue | undefined,
) => {
  switch (column.type) {
    case "text":
      return column.display === "badge"
        ? tableBadgeValue(value)
        : isTableText(value)
          ? value
          : null;
    case "number":
    case "boolean":
    case "date":
    case "dateTime":
      return tableSortScalar(column.type, value);
    case "reference":
      return isTableReference(value) ? value.label : null;
    case "list":
      return isTableList(value)
        ? value.map(({ label }) => label).join(", ")
        : null;
  }
};

export const tableSortScalar = <Value>(
  type: "number" | "boolean" | "date" | "dateTime",
  value: Value,
) => {
  if (type === "number") return isTableNumber(value) ? value : null;
  if (type === "boolean") return isTableBoolean(value) ? Number(value) : null;
  const date = resolveDate(value, type);
  return date ? DateTime.toEpochMillis(date.instant) : null;
};

export const compareTableSortValues = (
  left: string | number | null,
  right: string | number | null,
  direction: DataTableSort["direction"],
  nulls?: "first" | "last",
  locale?: string,
) => {
  if (left === right) return 0;
  const nullOrder = nulls === "first" ? -1 : 1;
  if (left === null) return nullOrder;
  if (right === null) return -nullOrder;
  const comparison =
    isTableNumber(left) && isTableNumber(right)
      ? left - right
      : compareTableText(String(left), String(right), locale);
  return direction === "asc" ? comparison : -comparison;
};

export const sortTableRows = (
  rows: readonly DataTableRow[],
  columns: readonly DataTableColumn[],
  sort: readonly DataTableSort[],
  locale?: string,
) => {
  const byId = new Map(columns.map((column) => [column.id, column]));
  return rows.slice().sort((leftRow, rightRow) => {
    for (const { id, direction } of sort) {
      const column = byId.get(id);
      if (!column || column.sortable === false) continue;
      const left = columnValue(column, leftRow.cells[id]);
      const right = columnValue(column, rightRow.cells[id]);
      const comparison = compareTableSortValues(
        left,
        right,
        direction,
        column.nulls,
        locale,
      );
      if (comparison !== 0) return comparison;
    }
    return 0;
  });
};

export const filterTableRows = (
  rows: readonly DataTableRow[],
  columns: readonly DataTableColumn[],
  search: string,
  locale: string,
) => {
  const query = search.trim().toLocaleLowerCase(locale);
  if (!query) return rows;
  const searchable = columns.filter(({ searchable }) => searchable !== false);
  return rows.filter((row) =>
    searchable.some((column) => {
      const value = row.cells[column.id];
      if (column.type === "text" && column.display === "badge")
        return tableBadgeSearchText(value, column.typeOptions)
          .toLocaleLowerCase(locale)
          .includes(query);
      if (column.type === "date" || column.type === "dateTime") {
        const date = resolveDate(value, column.type);
        return (
          !!date &&
          `${formatDateValue(date, column, locale)} ${dateIsoValue(date)}`
            .toLocaleLowerCase(locale)
            .includes(query)
        );
      }
      const text =
        column.type === "reference" && isTableReference(value)
          ? `${value.label} ${value.description ?? ""}`
          : column.type === "number" && isTableNumber(value)
            ? `${formatNumberValue(value, column.typeOptions, locale)} ${value}`
            : column.type === "boolean" && isTableBoolean(value)
              ? `${tableBooleanLabel(value, column.typeOptions)} ${value}`
              : String(columnValue(column, value) ?? "");
      return text.toLocaleLowerCase(locale).includes(query);
    }),
  );
};

export const updateSelectedRows = (
  selected: readonly string[],
  targets: readonly string[],
  checked: boolean,
) => {
  const next = new Set(selected);
  for (const id of targets) {
    if (checked) next.add(id);
    else next.delete(id);
  }
  return Array.from(next);
};

export const resolveTablePage = (
  rowCount: number,
  query: Pick<DataTablePublicState, "page" | "pageSize">,
) => {
  const pageSize = Math.max(1, query.pageSize);
  const pageCount = Math.max(1, Math.ceil(rowCount / pageSize));
  const page = Math.min(pageCount - 1, Math.max(0, query.page));
  const start = page * pageSize;
  return { page, pageCount, start, end: start + pageSize };
};

const edit = UiSchema.TaggedEnum({
  SetBoolean: { value: Schema.Boolean },
  AddItem: { itemId: Schema.String },
  RemoveItem: { itemId: Schema.String },
}).annotate({ identifier: "DataTableEdit" });

export const DataTableEdit = edit;

const eventFields = {
  RowActivated: { rowId: Schema.String },
  ItemActionRequested: {
    rowId: Schema.String,
    columnId: Schema.String,
    itemId: Schema.String,
    actionId: Schema.String,
  },
  RefreshRequested: {},
  ExportRequested: { actionId: Schema.String },
  GroupActionRequested: {
    fieldId: Schema.String,
    groupId: Schema.String,
    actionId: Schema.String,
  },
  GroupMoveRequested: {
    rowId: Schema.String,
    fieldId: Schema.String,
    groupId: Schema.String,
  },
  RowsReordered: { rowIds: Schema.Array(Schema.String) },
  StateChanged: { state: DataTableQuerySchema },
  SortChanged: { sort: Schema.Array(DataTableSortSchema) },
  SelectionChanged: { selectedRowIds: Schema.Array(Schema.String) },
  CellEditRequested: { rowId: Schema.String, columnId: Schema.String, edit },
  RowActionRequested: { rowId: Schema.String, actionId: Schema.String },
  BulkActionRequested: {
    rowIds: Schema.Array(Schema.String),
    actionId: Schema.String,
  },
};

export const DataTableEvents = UiSchema.TaggedEnum(eventFields).annotate({
  identifier: "DataTableEvents",
});

export const DataTableMessage = UiSchema.TaggedEnum({
  ReferenceImageFailed: { src: Schema.String },
  RowActivated: eventFields.RowActivated,
  PreferencesLoaded: { preferences: Schema.NullOr(DataTablePreferencesSchema) },
  ItemActionRequested: eventFields.ItemActionRequested,
  BuiltInExportRequested: {
    format: Schema.Literals(["csv", "json"]),
    locale: Schema.optionalKey(Schema.String),
  },
  ExportStarted: {},
  ExportFinished: { failed: Schema.Boolean },
  RefreshRequested: {},
  ExportRequested: eventFields.ExportRequested,
  GroupActionRequested: eventFields.GroupActionRequested,
  GroupMoveRequested: eventFields.GroupMoveRequested,
  ReorderRequested: {
    rowId: Schema.String,
    targetId: Schema.String,
    after: Schema.Boolean,
  },
  DragStarted: { rowId: Schema.String },
  DragEnded: {},
  DragDropped: { targetId: Schema.String },
  GroupDropped: { fieldId: Schema.String, groupId: Schema.String },
  ViewPicked: { view: DataTableViewSchema },
  GroupingToggled: { fieldId: Schema.String },
  GroupToggled: { key: Schema.String },
  ColumnResized: { id: Schema.String, delta: Schema.Finite },
  ColumnResizeReset: { id: Schema.String },
  ResizeStarted: { id: Schema.String, x: Schema.Finite, pointerId: Schema.Int },
  ResizeMoved: { x: Schema.Finite, pointerId: Schema.Int },
  ResizeEnded: { pointerId: Schema.Int },
  ColumnFiltersCleared: { id: Schema.String },
  ColumnSortCleared: { id: Schema.String },
  CellEditRequested: eventFields.CellEditRequested,
  RowActionRequested: eventFields.RowActionRequested,
  MenuOpened: { key: Schema.String },
  MenuClosed: { key: Schema.String },
  MenuQueryChanged: { key: Schema.String, query: Schema.String },
  SubmenuOpened: {
    key: Schema.String,
    filterColumnId: Schema.optionalKey(Schema.String),
  },
  SubmenuClosed: { key: Schema.String },
  SearchChanged: { value: Schema.String },
  SearchCleared: {},
  SearchSettled: { value: Schema.String },
  SearchReconciled: {},
  FilterInputChanged: {
    field: Schema.Literals(["primary", "secondary"]),
    value: Schema.String,
  },
  FilterOperatorChanged: { operator: TextFilterOperator },
  FilterValueToggled: { value: Schema.String, checked: Schema.Boolean },
  FilterApplied: {},
  ColumnFilterChanged: {
    id: Schema.String,
    filter: Schema.NullOr(ColumnFilter),
  },
  FilterCleared: {},
  FiltersCleared: {},
  PageRequested: { page: Schema.Int },
  ServerPageInvalidated: {},
  PageSizeRequested: { pageSize: Schema.Int },
  SortRequested: {
    columnId: Schema.String,
    direction: Schema.NullOr(DataTableSortSchema.fields.direction),
  },
  ColumnVisibilityChanged: { id: Schema.String, visible: Schema.Boolean },
  SelectionRequested: {
    rowIds: Schema.Array(Schema.String),
    checked: Schema.Boolean,
  },
  BulkActionRequested: { actionId: Schema.String },
}).annotate({ identifier: "DataTableMessage" });

export const dataTableOptions = {
  name: "DataTable",
  props: DataTablePropsSchema,
  model: Schema.Struct({
    menu: Schema.NullOr(Schema.String),
    submenu: Schema.NullOr(Schema.String),
    menuQuery: Schema.String,
    failedImages: Schema.Array(Schema.String),
    selectedRowIds: Schema.Array(Schema.String),
    query: DataTableQuerySchema,
    searchDraft: Schema.NullOr(
      Schema.Struct({
        value: Schema.String,
        base: Schema.String,
        submitted: Schema.NullOr(Schema.String),
      }),
    ),
    preferencesLoaded: Schema.Boolean,
    columnVisibility: Schema.Record(Schema.String, Schema.Boolean),
    columnSizing: Schema.Record(Schema.String, Schema.Finite),
    view: DataTableViewSchema,
    grouping: Schema.Array(Schema.String),
    collapsedGroups: Schema.Record(Schema.String, Schema.Boolean),
    dragging: Schema.NullOr(Schema.String),
    exporting: Schema.Boolean,
    exportFailed: Schema.Boolean,
    resizing: Schema.NullOr(
      Schema.Struct({
        id: Schema.String,
        x: Schema.Finite,
        width: Schema.Finite,
        pointerId: Schema.Int,
      }).annotate({ identifier: "DataTableResizeSession" }),
    ),
    filterDraft: Schema.NullOr(DataTableFilterDraftSchema),
    invalidFilter: Schema.Boolean,
  }).annotate({ identifier: "DataTableModel" }),
  message: DataTableMessage,
  events: DataTableEvents,
  restore: false,
} as const;

const available = (props: DataTableProps) =>
  props.status?.error === undefined &&
  (!props.status?.loading || props.rowData.length > 0);

export type TableModel = typeof dataTableOptions.model.Type;
type TableMessage = typeof DataTableMessage.Type;
type TableEvent = typeof DataTableEvents.Type;
type TableUpdate = Component.Update<
  TableModel,
  TableMessage,
  TableEvent,
  DataTableProps
>;

export const tableQuery = (
  props: DataTableProps,
  model: TableModel,
): DataTablePublicState =>
  props.state ?? { ...model.query, sort: props.sort ?? model.query.sort };

const activeSearchDraft = (
  draft: TableModel["searchDraft"],
  applied: string,
) =>
  draft && (draft.base === applied || draft.submitted === applied)
    ? draft
    : null;

export const tableHasSearchCriteria = (
  query: Pick<DataTablePublicState, "globalFilter" | "filters">,
) => !!(query.globalFilter?.trim() || query.filters?.length);

export const tableHasEmptyDataset = (
  rowCount: number,
  query: Pick<DataTablePublicState, "globalFilter" | "filters">,
) => rowCount === 0 && !tableHasSearchCriteria(query);

export const tableSearchValue = (
  draft: TableModel["searchDraft"],
  globalFilter: string | undefined,
) => activeSearchDraft(draft, globalFilter ?? "")?.value ?? globalFilter ?? "";

export const tableFeatures = (props: DataTableProps) => ({
  ...props.features,
  search: props.features?.search ?? props.search ?? true,
  filtering: props.features?.filtering ?? props.columnFilters ?? true,
  sorting: props.features?.sorting ?? true,
  columnVisibility: props.features?.columnVisibility ?? true,
  pagination: props.features?.pagination ?? props.pagination,
});

export const tableSelectedRowIds = (
  props: DataTableProps,
  model: TableModel,
) => {
  const supplied = new Set(props.rowData.map(({ id }) => id));
  return [
    ...new Set(props.selection?.selectedRowIds ?? model.selectedRowIds),
  ].filter((id) => supplied.has(id));
};

const serverPageCorrection = (props: DataTableProps, model: TableModel) => {
  const pagination = tableFeatures(props).pagination;
  if (!pagination || pagination.mode !== "server") return;
  const query = tableQuery(props, model);
  const { page } = resolveTablePage(pagination.rowCount, query);
  if (query.page !== page)
    return { requested: query.page, page, size: query.pageSize };
};

export const tablePreferencesKey = (
  pathname: string,
  columns: readonly string[],
  gallery: boolean,
) =>
  `data-table:${pathname}:${columns.join(",")}:${gallery ? "gallery" : "table"}:ui`;

const preferencesJson = Schema.fromJsonString(DataTablePreferencesSchema);
const decodePreferences = Schema.decodeUnknownOption(preferencesJson);
const encodePreferences = Schema.encodeSync(preferencesJson);
type TablePreferences = typeof DataTablePreferencesSchema.Type;

export const readTablePreferences = (
  key: string,
  host: Pick<Window, "localStorage"> | null | undefined = globalThis.window,
): TablePreferences | null => {
  try {
    return Option.getOrNull(decodePreferences(host?.localStorage.getItem(key)));
  } catch {
    return null;
  }
};

export const writeTablePreferences = (
  key: string,
  preferences: TablePreferences,
  host: Pick<Window, "localStorage"> | null | undefined = globalThis.window,
) => {
  try {
    host?.localStorage.setItem(key, encodePreferences(preferences));
  } catch {
    // Storage may be disabled; the current session still works.
  }
};

export const tablePreferences = (
  model: Pick<
    TableModel,
    | "preferencesLoaded"
    | "columnVisibility"
    | "columnSizing"
    | "grouping"
    | "view"
  >,
): TablePreferences | null =>
  model.preferencesLoaded
    ? {
        columnVisibility: model.columnVisibility,
        columnSizing: model.columnSizing,
        grouping: model.grouping,
        view: model.view,
      }
    : null;

export const tableVirtualization = (
  count: number,
  options:
    | NonNullable<NonNullable<DataTableProps["features"]>["virtualization"]>
    | undefined,
  flat: boolean,
) => {
  if (!flat || (options === undefined ? count < 100 : !options)) return;
  const config = typeof options === "object" ? options : undefined;
  const height = config?.height ?? 480;
  const itemSize = config?.estimateRowHeight ?? 64;
  const overscan = config?.overscan ?? 5;
  return {
    height,
    itemSize,
    overscan,
    initialCount: Math.min(count, Math.ceil(height / itemSize) + overscan),
    scroll: config?.scroll ?? "table",
  };
};

export const tableRowActions = (
  row: DataTableRow,
  siblings: readonly DataTableRow[],
  reorder: boolean,
  labels: Pick<Labels, "moveUp" | "moveDown">,
) => {
  const index = siblings.findIndex(({ id }) => id === row.id);
  const actions = (row.actions ?? []).map((action) => ({
    ...action,
    message: DataTableMessage.RowActionRequested({
      rowId: row.id,
      actionId: action.id,
    }),
  }));
  const moves =
    reorder && index >= 0
      ? [
          { target: siblings[index - 1], after: false, name: labels.moveUp },
          { target: siblings[index + 1], after: true, name: labels.moveDown },
        ].flatMap(({ target, after, name }) =>
          target
            ? [
                {
                  id: JSON.stringify(["move", after]),
                  name,
                  message: DataTableMessage.ReorderRequested({
                    rowId: row.id,
                    targetId: target.id,
                    after,
                  }),
                },
              ]
            : [],
        )
      : [];
  return [...moves, ...actions];
};

type TableWidthOptions = {
  width?: number | undefined;
  minWidth?: number | undefined;
  maxWidth?: number | undefined;
};
export const tableColumnLimits = (column: TableWidthOptions) => {
  const min = column.minWidth ?? 96;
  return { min, max: Math.max(min, column.maxWidth ?? 640) };
};
export const clampTableWidth = (
  column: TableWidthOptions,
  width = column.width ?? 208,
) => {
  const { min, max } = tableColumnLimits(column);
  return Math.min(max, Math.max(min, width));
};
export const tableColumnWidth = (
  column: DataTableColumn,
  sizing: TableModel["columnSizing"],
) => clampTableWidth(column, sizing[column.id]);
export const tableLayoutWidth = (
  widths: readonly number[],
  utilityColumns: number,
) => widths.reduce((total, width) => total + width, utilityColumns * 40);
export const tableResizeStep = (key: string) =>
  key === "ArrowLeft" ? -8 : key === "ArrowRight" ? 8 : 0;

export const activeTableGroups = <Field extends { readonly id: string }>(
  grouping: readonly string[],
  fields: readonly Field[],
) => grouping.flatMap((id) => fields.find((field) => field.id === id) ?? []);

export const tableGrouping = (props: DataTableProps, model: TableModel) =>
  activeTableGroups(model.grouping, props.features?.grouping?.fields ?? []);

export const canReorderTableRows = (props: DataTableProps, model: TableModel) =>
  !!props.features?.reordering &&
  !tableGrouping(props, model).length &&
  !tableQuery(props, model).sort?.length;

export const partitionTableGroups = <Row>(
  rows: readonly Row[],
  known: readonly string[],
  memberships: (row: Row) => readonly string[],
) => {
  const groups = new Map<string, Row[]>(known.map((id) => [id, []]));
  for (const row of rows) {
    for (const id of new Set(memberships(row))) {
      const group = groups.get(id);
      if (group) group.push(row);
      else groups.set(id, [row]);
    }
  }
  return groups;
};

export const tableGroupKey = (
  parent: string,
  fieldId: string,
  groupId: string,
) =>
  `${parent ? `${parent}/` : ""}${encodeURIComponent(fieldId)}:${encodeURIComponent(groupId)}`;

type LoadingGroupRow =
  | { kind: "row" }
  | { kind: "group"; depth: number; id?: string; collapsed: boolean };

export const tableLoadingGroupRows = (
  fields: readonly { id: string; groupIds?: readonly string[] }[],
  collapsedGroups: Readonly<Record<string, boolean>>,
  estimatedRows?: number,
): LoadingGroupRow[] => {
  const visit = (
    depth: number,
    parent: string | undefined,
    rowCount: number,
  ): LoadingGroupRow[] => {
    const field = fields[depth];
    if (!field) {
      return Array.from({ length: rowCount }, () => ({ kind: "row" }));
    }
    const limit = depth === 0 ? Math.min(2, rowCount) : 1;
    // An explicit estimate can spread across known top-level groups without
    // increasing the row budget or inventing additional groups.
    const knownLimit =
      depth === 0 && estimatedRows !== undefined ? rowCount : limit;
    const known =
      parent === undefined
        ? []
        : [...new Set(field.groupIds)].slice(0, knownLimit);
    const ids = known.length
      ? known
      : Array.from({ length: limit }, () => undefined);
    return ids.flatMap((id, index): LoadingGroupRow[] => {
      const childRows =
        Math.floor(rowCount / ids.length) +
        Number(index < rowCount % ids.length);
      const key =
        id === undefined || parent === undefined
          ? undefined
          : tableGroupKey(parent, field.id, id);
      const collapsed = key !== undefined && !!collapsedGroups[key];
      const header: LoadingGroupRow = { kind: "group", depth, id, collapsed };
      return collapsed
        ? [header]
        : [header, ...visit(depth + 1, key, childRows)];
    });
  };
  return visit(0, "", Math.min(100, Math.max(1, estimatedRows ?? 3)));
};

const reorderRows = (
  $: TableUpdate,
  rowId: string,
  targetId: string,
  after: boolean,
) => {
  const rowIds = $.props.rowData.map(({ id }) => id);
  const next = $.evolve({ dragging: null });
  if (
    !available($.props) ||
    !canReorderTableRows($.props, $.model) ||
    rowId === targetId ||
    !rowIds.includes(rowId) ||
    !rowIds.includes(targetId)
  )
    return next;
  const reordered = rowIds.filter((id) => id !== rowId);
  reordered.splice(reordered.indexOf(targetId) + Number(after), 0, rowId);
  return next.emit(DataTableEvents.RowsReordered({ rowIds: reordered }));
};

const moveGroup = (
  $: TableUpdate,
  rowId: string,
  fieldId: string,
  groupId: string,
) => {
  const field = tableGrouping($.props, $.model).find(
    ({ id }) => id === fieldId,
  );
  const row = $.props.rowData.find(({ id }) => id === rowId);
  const next = $.evolve({ dragging: null });
  if (
    !available($.props) ||
    !field?.movable ||
    !row ||
    row.groups?.[fieldId]?.includes(groupId)
  )
    return next;
  if (
    !field.groups?.some(({ id }) => id === groupId) &&
    !$.props.rowData.some((row) => row.groups?.[fieldId]?.includes(groupId))
  )
    return next;
  return next.emit(
    DataTableEvents.GroupMoveRequested({ rowId, fieldId, groupId }),
  );
};

const changeQuery = (
  $: TableUpdate,
  patch: Partial<DataTablePublicState>,
  ui: Partial<TableModel> = {},
  legacy?: TableEvent,
) => {
  const current = tableQuery($.props, $.model);
  const state = { ...current, ...patch };
  if (
    state.page === current.page &&
    state.pageSize === current.pageSize &&
    state.globalFilter === current.globalFilter &&
    state.filters === current.filters &&
    state.sort === current.sort
  )
    return $.evolve(ui);
  const step = $.evolve({
    ...ui,
    query: $.props.state
      ? $.model.query
      : { ...state, sort: $.props.sort ? $.model.query.sort : state.sort },
  }).emit(DataTableEvents.StateChanged({ state }));
  return legacy ? step.emit(legacy) : step;
};

const applySearch = ($: TableUpdate, value: string) => {
  const base = tableQuery($.props, $.model).globalFilter ?? "";
  const draft = activeSearchDraft($.model.searchDraft, base);
  if (value === base && draft?.base === base && draft.submitted !== null)
    return $.evolve({ searchDraft: { ...draft, value } });
  return changeQuery(
    $,
    { globalFilter: value || undefined, page: 0 },
    {
      menu: null,
      // Keep showing the submitted text until the controlled query catches up.
      searchDraft:
        $.props.state && value !== base
          ? { value, base, submitted: value }
          : null,
    },
  );
};

export const tableFilterDraft = (
  id: string,
  current?: ColumnFilter,
): typeof DataTableFilterDraftSchema.Type => ({
  id,
  primary:
    current?.kind === "text" || current?.kind === "boolean"
      ? String(current.value)
      : current?.kind === "number"
        ? String(current.min ?? "")
        : current?.kind === "date"
          ? (current.from ?? "")
          : "",
  secondary:
    current?.kind === "number"
      ? String(current.max ?? "")
      : current?.kind === "date"
        ? (current.to ?? "")
        : "",
  operator: current?.kind === "text" ? current.operator : "contains",
  values: current?.kind === "values" ? current.values : [],
});

const decodeFilter = Schema.decodeUnknownOption(ColumnFilter);
const decodeBound = Schema.decodeOption(Schema.FiniteFromString);

export const parseTableFilterDraft = (
  kind: ColumnFilter["kind"],
  {
    id,
    primary,
    secondary,
    operator,
    values,
  }: typeof DataTableFilterDraftSchema.Type,
): Option.Option<ColumnFilter> => {
  switch (kind) {
    case "number": {
      const min = primary.trim()
        ? decodeBound(primary)
        : Option.some(undefined);
      const max = secondary.trim()
        ? decodeBound(secondary)
        : Option.some(undefined);
      return Option.isNone(min) || Option.isNone(max)
        ? Option.none()
        : decodeFilter({ id, kind, min: min.value, max: max.value });
    }
    case "boolean":
      return decodeFilter({
        id,
        kind,
        value:
          primary === "true" ? true : primary === "false" ? false : undefined,
      });
    case "values":
      return decodeFilter({ id, kind, values });
    case "date":
      return decodeFilter({
        id,
        kind,
        from: primary || undefined,
        to: secondary || undefined,
      });
    case "text":
      return decodeFilter({ id, kind, operator, value: primary.trim() });
  }
};

const changeColumnFilter = (
  $: TableUpdate,
  id: string,
  filter: ColumnFilter | null,
  ui?: Partial<TableModel>,
) => {
  const filters = (tableQuery($.props, $.model).filters ?? []).filter(
    (current) => current.id !== id,
  );
  if (filter) filters.push(filter);
  return changeQuery(
    $,
    { filters: filters.length ? filters : undefined, page: 0 },
    ui,
  );
};

/** Derive visible rows without storing a second copy in the model. */
export const projectDataTableRows = <Row>(
  source: readonly Row[],
  query: DataTablePublicState,
  {
    pagination,
    grouped,
    sortMode,
    search,
    filter,
    sort,
  }: {
    pagination:
      | false
      | { mode?: "client" }
      | { mode: "server"; rowCount: number }
      | undefined;
    grouped: boolean;
    sortMode?: DataTableProps["sortMode"];
    search: (rows: readonly Row[], value: string) => readonly Row[];
    filter: (
      rows: readonly Row[],
      filters: readonly ColumnFilter[],
    ) => readonly Row[];
    sort: (
      rows: readonly Row[],
      sorting: readonly DataTableSort[],
    ) => readonly Row[];
  },
) => {
  const server = pagination && pagination.mode === "server";
  const filtered = server
    ? source
    : filter(search(source, query.globalFilter ?? ""), query.filters ?? []);
  const ordered =
    !server && sortMode !== "server" && query.sort?.length
      ? sort(filtered, query.sort)
      : filtered;
  const { pageSize } = query;
  const totalRows = server ? pagination.rowCount : ordered.length;
  const { page, pageCount, start, end } = resolveTablePage(totalRows, query);
  const paginationVisible = !!pagination && (server || !grouped);
  const rows =
    paginationVisible && !server ? ordered.slice(start, end) : ordered;
  return {
    rows,
    filtered,
    ordered,
    pageSize,
    totalRows,
    pageCount,
    page,
    paginationVisible,
  };
};

export const dataTablePage = (
  props: DataTableProps,
  model: TableModel,
  locale: string,
) => {
  const pagination = tableFeatures(props).pagination;
  const columns = tableDataColumns(props.columnDefs);
  return {
    ...projectDataTableRows(props.rowData, tableQuery(props, model), {
      pagination,
      grouped: tableGrouping(props, model).length > 0,
      sortMode: props.sortMode,
      search: (rows, value) => filterTableRows(rows, columns, value, locale),
      filter: (rows, filters) => filterTableColumns(rows, columns, filters),
      sort: (rows, sorting) => sortTableRows(rows, columns, sorting, locale),
    }),
    pageSizes: (pagination && pagination.pageSizes) || defaultPageSizes,
  };
};

export type CsvValue = string | number | boolean | null | undefined;
export const encodeTableCsv = (
  headers: readonly CsvValue[],
  data: readonly (readonly CsvValue[])[],
) =>
  Effect.runSync(
    Stream.fromIterable([headers, ...data]).pipe(
      Stream.map((row) =>
        row.map((value) => (value == null ? "" : String(value))),
      ),
      Stream.pipeThroughChannel(Csv.encodeString({ newline: "\n" })),
      Stream.runCollect,
      Effect.map((parts) => parts.join("").slice(0, -1)),
    ),
  );

export const tableExportFilename = (name: string, extension: string) =>
  name.includes(".")
    ? name.replace(/\.[^/.]+$/, `.${extension}`)
    : `${name}.${extension}`;

export const downloadTableBlob = (
  content: string,
  type: string,
  filename: string,
) => {
  const url = window.URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    requestAnimationFrame(() => window.URL.revokeObjectURL(url));
  }
};

export const tableExportValue = (
  column: DataTableColumn,
  row: DataTableRow,
  locale: string,
): CsvValue => {
  const value = row.cells[column.id];
  switch (column.type) {
    case "date":
    case "dateTime": {
      const date = resolveDate(value, column.type);
      return !date
        ? null
        : column.typeOptions?.exportFormat === "formatted"
          ? formatDateValue(date, column, locale)
          : dateIsoValue(date);
    }
    case "reference":
      return isTableReference(value)
        ? [value.label, value.description].filter(Boolean).join(" — ")
        : "";
    case "list":
      return isTableList(value)
        ? value.map(({ label }) => label).join(", ")
        : "";
    case "boolean":
      return !isTableBoolean(value)
        ? null
        : column.typeOptions?.exportFormat === "formatted"
          ? tableBooleanLabel(value, column.typeOptions)
          : value;
    case "number":
      return !isTableNumber(value)
        ? null
        : column.typeOptions?.exportFormat === "formatted"
          ? formatNumberValue(value, column.typeOptions, locale)
          : value;
    default:
      return columnValue(column, value);
  }
};

const DownloadTable = Command.make(
  "DataTable/Download",
  {
    args: {
      filename: Schema.String,
      content: Schema.Redacted(Schema.String, { disallowJsonEncode: true }),
      type: Schema.String,
    },
  },
  ({ filename, content, type }) =>
    Effect.try(() =>
      downloadTableBlob(Redacted.value(content), type, filename),
    ).pipe(
      Effect.match({
        onSuccess: () => DataTableMessage.ExportFinished({ failed: false }),
        onFailure: () => DataTableMessage.ExportFinished({ failed: true }),
      }),
    ),
);

const update: (
  context: Component.Update<
    TableModel,
    TableMessage,
    TableEvent,
    DataTableProps
  >,
  message: TableMessage,
) => TableModel | Component.Step<TableModel, TableMessage, TableEvent> =
  Component.define(dataTableOptions).update({
    ReferenceImageFailed: ($, { src }) =>
      $.model.failedImages.includes(src)
        ? $.model
        : $.evolve({ failedImages: [...$.model.failedImages, src] }),
    RowActivated: ($, { rowId }) =>
      $.props.rowActivation &&
      available($.props) &&
      $.props.rowData.some(({ id }) => id === rowId)
        ? $.emit(DataTableEvents.RowActivated({ rowId }))
        : $.model,
    PreferencesLoaded: ($, { preferences }) =>
      $.model.preferencesLoaded
        ? $.model
        : $.evolve({
            preferencesLoaded: true,
            columnVisibility: {
              ...$.model.columnVisibility,
              ...preferences?.columnVisibility,
            },
            columnSizing: preferences?.columnSizing ?? $.model.columnSizing,
            grouping: preferences?.grouping ?? $.model.grouping,
            view: $.props.features?.gallery
              ? (preferences?.view ?? $.model.view)
              : "table",
          }),
    ItemActionRequested: ($, request) => {
      const row = $.props.rowData.find(({ id }) => id === request.rowId);
      const column = $.props.columnDefs.find(
        ({ id }) => id === request.columnId,
      );
      const items = row?.cells[request.columnId];
      return available($.props) &&
        column?.type === "list" &&
        isTableList(items) &&
        items.some(({ value }) => value === request.itemId) &&
        column.itemActions?.some(
          ({ id, disabled }) => id === request.actionId && !disabled,
        )
        ? $.emit(DataTableEvents.ItemActionRequested(request))
        : $.model;
    },
    ExportStarted: ($) => $.evolve({ exporting: true, exportFailed: false }),
    ExportFinished: ($, { failed }) =>
      $.evolve({ exporting: false, exportFailed: failed }),
    BuiltInExportRequested: (
      $,
      { format, locale = $.props.locale ?? "en" },
    ) => {
      const feature = $.props.features?.export;
      if (
        !feature ||
        feature.pending ||
        $.model.exporting ||
        feature.builtIn === false ||
        !available($.props)
      )
        return $.model;
      const projection = dataTablePage($.props, $.model, locale);
      const rows =
        feature.scope === "currentPage" ? projection.rows : projection.ordered;
      if (!rows.length) return $.model;
      const columns = tableDataColumns(
        $.props.columnDefs.filter(
          ({ id, export: enabled }) =>
            enabled !== false && $.model.columnVisibility[id] !== false,
        ),
      ).filter(({ export: enabled }) => enabled !== false);
      const content =
        format === "csv"
          ? encodeTableCsv(
              columns.map(({ headerName }) => headerName),
              rows.map((row) =>
                columns.map((column) => tableExportValue(column, row, locale)),
              ),
            )
          : JSON.stringify(
              rows.map((row) =>
                Object.fromEntries(
                  columns.map((column) => [
                    column.id,
                    tableExportValue(column, row, locale),
                  ]),
                ),
              ),
              null,
              2,
            );
      return $.evolve({ menu: null, exporting: true, exportFailed: false }).run(
        DownloadTable.make({
          content: Redacted.make(content),
          filename: tableExportFilename(feature.baseName, format),
          type:
            format === "csv"
              ? "text/csv;charset=utf-8"
              : "application/json;charset=utf-8",
        }),
      );
    },
    RefreshRequested: ($) =>
      $.props.features?.refresh
        ? $.emit(DataTableEvents.RefreshRequested())
        : $.model,
    ExportRequested: ($, { actionId }) =>
      !$.props.features?.export?.pending &&
      $.props.features?.export?.actions?.some(
        ({ id, disabled }) => id === actionId && !disabled,
      )
        ? $.emit(DataTableEvents.ExportRequested({ actionId }))
        : $.model,
    GroupActionRequested: ($, request) =>
      available($.props) &&
      $.props.features?.grouping?.fields.some(
        ({ id, actions }) =>
          id === request.fieldId &&
          actions?.some(
            ({ id, disabled }) => id === request.actionId && !disabled,
          ),
      )
        ? $.emit(DataTableEvents.GroupActionRequested(request))
        : $.model,
    GroupMoveRequested: ($, { rowId, fieldId, groupId }) =>
      moveGroup($, rowId, fieldId, groupId),
    ReorderRequested: ($, { rowId, targetId, after }) =>
      reorderRows($, rowId, targetId, after),
    DragStarted: ($, { rowId }) => $.evolve({ dragging: rowId }),
    DragEnded: ($) => $.evolve({ dragging: null }),
    DragDropped: ($, { targetId }) =>
      $.model.dragging === null
        ? $.model
        : reorderRows(
            $,
            $.model.dragging,
            targetId,
            $.props.rowData.findIndex(({ id }) => id === $.model.dragging) <
              $.props.rowData.findIndex(({ id }) => id === targetId),
          ),
    GroupDropped: ($, { fieldId, groupId }) =>
      $.model.dragging === null
        ? $.model
        : moveGroup($, $.model.dragging, fieldId, groupId),
    ViewPicked: ($, { view }) =>
      view === "table" || $.props.features?.gallery
        ? $.evolve({ view, menu: null })
        : $.model,
    GroupingToggled: ($, { fieldId }) =>
      $.props.features?.grouping?.fields.some(({ id }) => id === fieldId)
        ? $.evolve({
            grouping: updateSelectedRows(
              $.model.grouping,
              [fieldId],
              !$.model.grouping.includes(fieldId),
            ),
          })
        : $.model,
    GroupToggled: ($, { key }) =>
      $.evolve({
        collapsedGroups: {
          ...$.model.collapsedGroups,
          [key]: !$.model.collapsedGroups[key],
        },
      }),
    ColumnResized: ($, { id, delta }) => {
      const column = $.props.columnDefs.find((column) => column.id === id);
      if (!column || column.resizable === false) return $.model;
      const sizing = {
        ...$.model.columnSizing,
        [id]: tableColumnWidth(column, $.model.columnSizing) + delta,
      };
      return $.evolve({
        columnSizing: { ...sizing, [id]: tableColumnWidth(column, sizing) },
      });
    },
    ColumnResizeReset: ($, { id }) => {
      const column = $.props.columnDefs.find((column) => column.id === id);
      if (!column || column.resizable === false) return $.model;
      return $.evolve({
        columnSizing: {
          ...$.model.columnSizing,
          [id]: clampTableWidth(column),
        },
      });
    },
    ResizeStarted: ($, { id, x, pointerId }) => {
      const column = $.props.columnDefs.find((column) => column.id === id);
      return column && column.resizable !== false
        ? $.evolve({
            resizing: {
              id,
              x,
              pointerId,
              width: tableColumnWidth(column, $.model.columnSizing),
            },
          })
        : $.model;
    },
    ResizeMoved: ($, { x, pointerId }) => {
      const resize = $.model.resizing;
      const column =
        resize && $.props.columnDefs.find(({ id }) => id === resize.id);
      if (
        !resize ||
        resize.pointerId !== pointerId ||
        !column ||
        column.resizable === false
      )
        return $.model;
      return $.evolve({
        columnSizing: {
          ...$.model.columnSizing,
          [resize.id]: tableColumnWidth(column, {
            [resize.id]: resize.width + x - resize.x,
          }),
        },
      });
    },
    ResizeEnded: ($, { pointerId }) =>
      $.model.resizing?.pointerId === pointerId
        ? $.evolve({ resizing: null })
        : $.model,
    ColumnFiltersCleared: ($, { id }) => {
      const column = $.props.columnDefs.find((column) => column.id === id);
      if (!column || !tableFeatures($.props).filtering) return $.model;
      const owned = new Set([
        id,
        ...tableDataColumns([column]).map(({ id }) => id),
      ]);
      const filters = tableQuery($.props, $.model).filters?.filter(
        ({ id }) => !owned.has(id),
      );
      return changeQuery(
        $,
        { filters: filters?.length ? filters : undefined, page: 0 },
        { filterDraft: null, invalidFilter: false },
      );
    },
    ColumnSortCleared: ($, { id }) => {
      const column = $.props.columnDefs.find((column) => column.id === id);
      if (!column || !tableFeatures($.props).sorting) return $.model;
      const owned = new Set([
        id,
        ...tableDataColumns([column]).map(({ id }) => id),
      ]);
      const sort = (tableQuery($.props, $.model).sort ?? []).filter(
        ({ id }) => !owned.has(id),
      );
      return changeQuery(
        $,
        { sort },
        {},
        DataTableEvents.SortChanged({ sort }),
      );
    },
    MenuOpened: ($, { key }) =>
      $.evolve({ menu: key, submenu: null, menuQuery: "" }),
    MenuQueryChanged: ($, { key, query }) =>
      $.model.menu === key ? $.evolve({ menuQuery: query }) : $.model,
    MenuClosed: ($, { key }) =>
      $.model.menu === key ? $.evolve({ menu: null, submenu: null }) : $.model,
    SubmenuOpened: ($, { key, filterColumnId }) =>
      $.evolve({
        submenu: key,
        menuQuery: "",
        ...(filterColumnId === undefined
          ? {}
          : {
              filterDraft: tableFilterDraft(
                filterColumnId,
                tableQuery($.props, $.model).filters?.find(
                  ({ id }) => id === filterColumnId,
                ),
              ),
              invalidFilter: false,
            }),
      }),
    SubmenuClosed: ($, { key }) =>
      $.model.submenu === key ? $.evolve({ submenu: null }) : $.model,
    SearchChanged: ($, { value }) => {
      if (!tableFeatures($.props).search) return $.model;
      const base = tableQuery($.props, $.model).globalFilter ?? "";
      const draft = activeSearchDraft($.model.searchDraft, base);
      return $.evolve({
        searchDraft: {
          value,
          base,
          submitted: draft?.base === base ? draft.submitted : null,
        },
      });
    },
    SearchCleared: ($) =>
      tableFeatures($.props).search ? applySearch($, "") : $.model,
    SearchSettled: ($, { value }) => {
      const base = tableQuery($.props, $.model).globalFilter ?? "";
      const draft = activeSearchDraft($.model.searchDraft, base);
      return tableFeatures($.props).search && draft?.value === value
        ? applySearch($, value)
        : $.model;
    },
    SearchReconciled: ($) => {
      const base = tableQuery($.props, $.model).globalFilter ?? "";
      const draft = activeSearchDraft($.model.searchDraft, base);
      return $.evolve({
        searchDraft:
          tableFeatures($.props).search && draft && draft.value !== base
            ? { ...draft, base, submitted: null }
            : null,
      });
    },
    FilterInputChanged: ($, { field, value }) => {
      const draft = $.model.filterDraft;
      return draft
        ? $.evolve({
            filterDraft: { ...draft, [field]: value },
            invalidFilter: false,
          })
        : $.model;
    },
    FilterOperatorChanged: ($, { operator }) => {
      const draft = $.model.filterDraft;
      return draft
        ? $.evolve({
            filterDraft: { ...draft, operator },
            invalidFilter: false,
          })
        : $.model;
    },
    FilterValueToggled: ($, { value, checked }) => {
      const draft = $.model.filterDraft;
      return draft
        ? $.evolve({
            filterDraft: {
              ...draft,
              values: updateSelectedRows(draft.values, [value], checked),
            },
            invalidFilter: false,
          })
        : $.model;
    },
    FilterApplied: ($) => {
      const draft = $.model.filterDraft;
      if (!tableFeatures($.props).filtering || !draft) return $.model;
      const column = tableDataColumns($.props.columnDefs).find(
        ({ id, filterable }) => id === draft.id && filterable !== false,
      );
      if (!column) return $.model;
      const decoded = parseTableFilterDraft(tableFilterKind(column), draft);
      return Option.isNone(decoded)
        ? $.evolve({ invalidFilter: true })
        : changeColumnFilter($, draft.id, decoded.value, {
            invalidFilter: false,
          });
    },
    FilterCleared: ($) => {
      const draft = $.model.filterDraft;
      if (!draft) return $.model;
      return changeColumnFilter($, draft.id, null, {
        filterDraft: tableFilterDraft(draft.id),
        invalidFilter: false,
      });
    },
    ColumnFilterChanged: ($, { id, filter }) => {
      if (
        !tableFeatures($.props).filtering ||
        !tableDataColumns($.props.columnDefs).some(
          (column) => column.id === id && column.filterable !== false,
        ) ||
        (filter && filter.id !== id)
      )
        return $.model;
      return changeColumnFilter($, id, filter);
    },
    FiltersCleared: ($) =>
      changeQuery(
        $,
        { filters: undefined, page: 0 },
        {
          filterDraft: null,
          invalidFilter: false,
        },
      ),
    PageRequested: ($, { page }) =>
      tableFeatures($.props).pagination && page >= 0
        ? changeQuery($, { page }, { menu: null })
        : $.model,
    ServerPageInvalidated: ($) => {
      const correction = serverPageCorrection($.props, $.model);
      return correction ? changeQuery($, { page: correction.page }) : $.model;
    },
    PageSizeRequested: ($, { pageSize }) => {
      const pagination = tableFeatures($.props).pagination;
      return pagination &&
        (pagination.pageSizes ?? defaultPageSizes).includes(pageSize)
        ? changeQuery($, { pageSize, page: 0 }, { menu: null })
        : $.model;
    },
    SortRequested: ($, { columnId, direction }) => {
      if (
        !tableFeatures($.props).sorting ||
        !tableDataColumns($.props.columnDefs).some(
          ({ id, sortable }) => id === columnId && sortable !== false,
        )
      )
        return $.model;
      const sort =
        direction === null
          ? (tableQuery($.props, $.model).sort ?? []).filter(
              ({ id }) => id !== columnId,
            )
          : [{ id: columnId, direction }];
      return changeQuery(
        $,
        { sort: sort.length ? sort : undefined, page: 0 },
        {},
        DataTableEvents.SortChanged({ sort }),
      );
    },
    ColumnVisibilityChanged: ($, { id, visible }) =>
      tableFeatures($.props).columnVisibility &&
      $.props.columnDefs.some(
        (column) => column.id === id && column.hideable !== false,
      )
        ? $.evolve({
            columnVisibility: { ...$.model.columnVisibility, [id]: visible },
          })
        : $.model,
    SelectionRequested: ($, { rowIds, checked }) => {
      if (!available($.props) || !$.props.selection) return $.model;
      const requested = new Set(rowIds);
      const targets = $.props.rowData
        .filter((row) => row.selectable !== false && requested.has(row.id))
        .map(({ id }) => id);
      if (targets.length === 0) return $.model;
      const controlled = $.props.selection.selectedRowIds;
      const selectedRowIds = updateSelectedRows(
        controlled ?? $.model.selectedRowIds,
        targets,
        checked,
      );
      return $.evolve(controlled ? {} : { selectedRowIds }).emit(
        DataTableEvents.SelectionChanged({ selectedRowIds }),
      );
    },
    CellEditRequested: ($, { rowId, columnId, edit }) => {
      if (!available($.props)) return $.model;
      const row = $.props.rowData.find(({ id }) => id === rowId);
      const column = $.props.columnDefs.find(({ id }) => id === columnId);
      if (!row || !column || row.disabledColumnIds?.includes(columnId))
        return $.model;
      const value = row.cells[columnId];
      if (edit._tag === "SetBoolean") {
        if (
          column.type !== "boolean" ||
          !column.editable ||
          !isTableBoolean(value) ||
          edit.value === value
        )
          return $.model;
      } else {
        if (column.type !== "list") return $.model;
        const items = isTableList(value) ? value : [];
        const contains = items.some(({ value }) => value === edit.itemId);
        if (edit._tag === "AddItem") {
          if (
            contains ||
            !column.options?.some(({ value }) => value === edit.itemId)
          )
            return $.model;
        } else if (!contains || !column.allowRemove) return $.model;
      }
      return $.emit(
        DataTableEvents.CellEditRequested({ rowId, columnId, edit }),
      );
    },
    RowActionRequested: ($, { rowId, actionId }) => {
      const row = $.props.rowData.find(({ id }) => id === rowId);
      if (
        !available($.props) ||
        !row?.actions?.some(({ id, disabled }) => id === actionId && !disabled)
      )
        return $.model;
      return $.emit(DataTableEvents.RowActionRequested({ rowId, actionId }));
    },
    BulkActionRequested: ($, { actionId }) => {
      const selection = $.props.selection;
      if (
        !available($.props) ||
        !selection?.bulkActions?.some(
          ({ id, disabled }) => id === actionId && !disabled,
        )
      )
        return $.model;
      const rowIds = tableSelectedRowIds($.props, $.model);
      return rowIds.length > 0
        ? $.emit(DataTableEvents.BulkActionRequested({ actionId, rowIds }))
        : $.model;
    },
  });

export const dataTableBehaviours = {
  subscriptions: ({
    props,
    model,
  }: {
    props: DataTableProps;
    model: TableModel;
  }) => {
    const correction = serverPageCorrection(props, model);
    const applied = tableQuery(props, model).globalFilter ?? "";
    const draft = model.searchDraft;
    const searchEnabled = tableFeatures(props).search;
    return [
      correction &&
        Subscription.make(
          "reconcile-server-page",
          [correction.requested, correction.page, correction.size],
          () => Stream.make(DataTableMessage.ServerPageInvalidated()),
        ),
      draft &&
        (!searchEnabled || draft.base !== applied
          ? Subscription.make(
              "reconcile-search",
              Stream.make(DataTableMessage.SearchReconciled()),
            )
          : draft.value !== draft.submitted &&
            (draft.value !== applied || draft.submitted === null) &&
            Subscription.make("debounce-search", draft.value, (value) =>
              Stream.fromEffect(
                Effect.sleep("250 millis").pipe(
                  Effect.as(DataTableMessage.SearchSettled({ value })),
                ),
              ),
            )),
    ];
  },
  init: ({ props }: { props: DataTableProps }): TableModel => ({
    menu: null,
    submenu: null,
    menuQuery: "",
    failedImages: [],
    selectedRowIds: [],
    searchDraft: null,
    query: {
      globalFilter: props.initialState?.globalFilter,
      filters: props.initialState?.filters,
      sort: props.initialState?.sort,
      page: props.initialState?.page ?? 0,
      pageSize:
        props.initialState?.pageSize ??
        (props.pagination?.mode === undefined
          ? props.pagination?.pageSizes?.[0]
          : undefined) ??
        DEFAULT_PAGE_SIZE,
    },
    columnVisibility: props.initialState?.columnVisibility ?? {},
    preferencesLoaded: false,
    columnSizing: {},
    view: props.initialState?.view ?? "table",
    grouping: props.features?.grouping?.initial ?? [],
    collapsedGroups: {},
    dragging: null,
    exporting: false,
    exportFailed: false,
    resizing: null,
    filterDraft: null,
    invalidFilter: false,
  }),
  update,
};

export { DataTablePropsSchema } from "./schema";
