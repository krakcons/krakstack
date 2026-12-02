import { useAtom, useAtomSet } from "@effect/atom-react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { BrowserKeyValueStore } from "@effect/platform-browser";
import { useVirtualizer, useWindowVirtualizer } from "@tanstack/react-virtual";
import { DateTime, Effect, Formatter, Option, Schema, Stream } from "effect";
import { Csv } from "effect/encoding";
import { AsyncResult, Atom } from "effect/reactivity";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Download,
  EyeOff,
  FileJson,
  FileText,
  GripVertical,
  LayoutGrid,
  ListFilter,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Rows3,
  Search,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import {
  createContext,
  type ComponentType,
  type ComponentProps,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent as PrimitiveDropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem as PrimitiveDropdownMenuItem,
  DropdownMenuLabel as PrimitiveDropdownMenuLabel,
  DropdownMenuSeparator as PrimitiveDropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent as PrimitiveDropdownMenuSubContent,
  DropdownMenuSubTrigger as PrimitiveDropdownMenuSubTrigger,
  DropdownMenuTrigger as PrimitiveDropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input as PrimitiveInput } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent as PrimitiveSelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loading } from "@/components/ui/loading";
import {
  Menubar as PrimitiveMenubar,
  MenubarCheckboxItem as PrimitiveMenubarCheckboxItem,
  MenubarContent as PrimitiveMenubarContent,
  MenubarGroup,
  MenubarItem as PrimitiveMenubarItem,
  MenubarLabel as PrimitiveMenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem as PrimitiveMenubarRadioItem,
  MenubarSeparator as PrimitiveMenubarSeparator,
  MenubarSub,
  MenubarSubContent as PrimitiveMenubarSubContent,
  MenubarSubTrigger as PrimitiveMenubarSubTrigger,
  MenubarTrigger as PrimitiveMenubarTrigger,
} from "@/components/ui/menubar";
import {
  Pagination,
  paginationMessages,
  type PaginationMessages,
} from "@/components/ui/pagination";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Table as PrimitiveTable,
  TableBody as PrimitiveTableBody,
  TableCell as PrimitiveTableCell,
  TableHead as PrimitiveTableHead,
  TableHeader as PrimitiveTableHeader,
  TableRow as PrimitiveTableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent as PrimitiveTooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ColumnFilter,
  DEFAULT_PAGE_SIZE,
  TextFilterOperator,
  type QueryType,
  type SortDirection,
} from "@/lib/query";
import { cn } from "@/lib/utils";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";

/** Presentation only. Popup classes are applied inside portals, not to their triggers. */
export type DataTableClassNames = {
  table?: Partial<
    Record<"content" | "header" | "body" | "row" | "head" | "cell", string>
  >;
  toolbar?: Partial<Record<"content" | "search" | "trigger", string>>;
  menu?: Partial<
    Record<
      "content" | "subContent" | "label" | "item" | "separator" | "subTrigger",
      string
    >
  >;
  popup?: Partial<Record<"select" | "tooltip", string>>;
  pagination?: string;
  gallery?: string;
  feedback?: Partial<Record<"loading" | "empty" | "error", string>>;
};

const DataTableStylesContext = createContext<DataTableClassNames | undefined>(
  undefined,
);

// Context follows portals; primitive props, refs and event handlers pass through unchanged.
const styledTablePart = <Props extends object>(
  Part: ComponentType<Props>,
  slot: string,
  style: (styles: DataTableClassNames | undefined) => string | undefined,
) => {
  const StyledPart = (props: Props & { className?: string }) => {
    const styles = useContext(DataTableStylesContext);
    const className = cn(props.className, style(styles));
    return <Part data-table-slot={slot} {...props} className={className} />;
  };
  return StyledPart;
};

const Table = styledTablePart(
  PrimitiveTable,
  "table",
  (s) => s?.table?.content,
);
const TableHeader = styledTablePart(
  PrimitiveTableHeader,
  "header",
  (s) => s?.table?.header,
);
const TableBody = styledTablePart(
  PrimitiveTableBody,
  "body",
  (s) => s?.table?.body,
);
const TableRow = styledTablePart(
  PrimitiveTableRow,
  "row",
  (s) => s?.table?.row,
);
const TableHead = styledTablePart(
  PrimitiveTableHead,
  "head",
  (s) => s?.table?.head,
);
const TableCell = styledTablePart(
  PrimitiveTableCell,
  "cell",
  (s) => s?.table?.cell,
);
const Input = styledTablePart(
  PrimitiveInput,
  "input",
  (s) => s?.toolbar?.search,
);
const Menubar = styledTablePart(
  PrimitiveMenubar,
  "menubar",
  (s) => s?.toolbar?.content,
);
const MenubarTrigger = styledTablePart(
  PrimitiveMenubarTrigger,
  "menu-trigger",
  (s) => s?.toolbar?.trigger,
);
const MenubarContent = styledTablePart(
  PrimitiveMenubarContent,
  "menu",
  (s) => s?.menu?.content,
);
const MenubarSubContent = styledTablePart(
  PrimitiveMenubarSubContent,
  "submenu",
  (s) => s?.menu?.subContent,
);
const MenubarSubTrigger = styledTablePart(
  PrimitiveMenubarSubTrigger,
  "submenu-trigger",
  (s) => s?.menu?.subTrigger,
);
const MenubarItem = styledTablePart(
  PrimitiveMenubarItem,
  "menu-item",
  (s) => s?.menu?.item,
);
const MenubarCheckboxItem = styledTablePart(
  PrimitiveMenubarCheckboxItem,
  "menu-checkbox-item",
  (s) => s?.menu?.item,
);
const MenubarRadioItem = styledTablePart<
  ComponentProps<typeof PrimitiveMenubarRadioItem>
>(PrimitiveMenubarRadioItem, "menu-radio-item", (s) => s?.menu?.item);
const MenubarLabel = styledTablePart(
  PrimitiveMenubarLabel,
  "menu-label",
  (s) => s?.menu?.label,
);
const MenubarSeparator = styledTablePart(
  PrimitiveMenubarSeparator,
  "menu-separator",
  (s) => s?.menu?.separator,
);
const DropdownMenuTrigger = styledTablePart(
  PrimitiveDropdownMenuTrigger,
  "row-menu-trigger",
  (s) => s?.toolbar?.trigger,
);
const DropdownMenuContent = styledTablePart(
  PrimitiveDropdownMenuContent,
  "row-menu",
  (s) => s?.menu?.content,
);
const DropdownMenuSubContent = styledTablePart(
  PrimitiveDropdownMenuSubContent,
  "row-submenu",
  (s) => s?.menu?.subContent,
);
const DropdownMenuSubTrigger = styledTablePart(
  PrimitiveDropdownMenuSubTrigger,
  "row-submenu-trigger",
  (s) => s?.menu?.subTrigger,
);
const DropdownMenuItem = styledTablePart(
  PrimitiveDropdownMenuItem,
  "row-menu-item",
  (s) => s?.menu?.item,
);
const DropdownMenuLabel = styledTablePart(
  PrimitiveDropdownMenuLabel,
  "row-menu-label",
  (s) => s?.menu?.label,
);
const DropdownMenuSeparator = styledTablePart(
  PrimitiveDropdownMenuSeparator,
  "row-menu-separator",
  (s) => s?.menu?.separator,
);
const SelectContent = styledTablePart(
  PrimitiveSelectContent,
  "select-popup",
  (s) => s?.popup?.select,
);
const TooltipContent = styledTablePart(
  PrimitiveTooltipContent,
  "tooltip",
  (s) => s?.popup?.tooltip,
);

type RowData = object;

export type DataTableView = "table" | "gallery";

interface DataTableUiState {
  columnVisibility: Record<string, boolean>;
  columnSizing: Record<string, number>;
  rowSelection: Record<string, boolean>;
  grouping: readonly string[];
  collapsedGroups: Record<string, boolean>;
  view: DataTableView;
}

export type DataTablePublicState = QueryType;

type DataTableState = QueryType & DataTableUiState;

type DataTablePersistedUiState = Pick<
  DataTableUiState,
  "columnVisibility" | "columnSizing" | "view"
> &
  Partial<Pick<DataTableUiState, "grouping">>;

type DataTableTransientUiState = Omit<
  DataTableUiState,
  keyof DataTablePersistedUiState
>;

const DataTablePersistedUiStateSchema = Schema.Struct({
  columnVisibility: Schema.Record(Schema.String, Schema.Boolean),
  columnSizing: Schema.Record(Schema.String, Schema.Finite),
  grouping: Schema.optionalKey(Schema.Array(Schema.String)),
  view: Schema.Literals(["table", "gallery"]),
}).annotate({ identifier: "DataTablePersistedUiState" });

const dataTableStorageRuntime = Atom.runtime(
  BrowserKeyValueStore.layerLocalStorage,
);

export interface DataTableValueGetterParams<TData extends RowData> {
  data: TData;
  rowId: string;
  rowIndex: number;
  colDef: DataTableColDef<TData>;
}

export interface DataTableCellRendererParams<
  TData extends RowData,
> extends DataTableValueGetterParams<TData> {
  value: unknown;
}

export interface DataTableListItem {
  icon?: ReactNode;
  imageSrc?: string;
  label: string;
  value?: string;
}

export interface DataTableReferenceItem {
  label: string;
  icon?: ReactNode;
  iconClassName?: string;
  /** Secondary text, such as a user's email or a record identifier. */
  description?: string | null;
  imageSrc?: string | null;
}

export interface DataTableReferenceOptions<TData> {
  getItem: (row: TData) => DataTableReferenceItem | null | undefined;
  emptyLabel?: ReactNode;
  imageVariant?: "circle" | "square";
}

export const DataTableReferenceCell = ({
  item,
  emptyLabel = "—",
  imageVariant = "circle",
}: {
  item: DataTableReferenceItem | null | undefined;
  emptyLabel?: ReactNode;
  imageVariant?: "circle" | "square";
}) => {
  const [failedImage, setFailedImage] = useState<string>();
  if (!item) return emptyLabel;
  const initials = item.label
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.slice(0, 1))
    .join("")
    .toLocaleUpperCase();
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div
        className={cn(
          "bg-muted flex size-8 shrink-0 items-center justify-center overflow-hidden text-xs font-medium",
          imageVariant === "circle" ? "rounded-full" : "rounded-md",
          item.iconClassName,
        )}
      >
        {item.icon ? (
          <span aria-hidden="true" className="[&_svg]:size-4">
            {item.icon}
          </span>
        ) : item.imageSrc && item.imageSrc !== failedImage ? (
          <img
            src={item.imageSrc}
            alt={item.label}
            className="size-full object-cover"
            onError={() => setFailedImage(item.imageSrc ?? undefined)}
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </div>
      <div className="flex min-w-0 flex-col leading-tight">
        <span className="truncate font-medium">{item.label}</span>
        {item.description ? (
          <span className="text-muted-foreground truncate text-xs">
            {item.description}
          </span>
        ) : null}
      </div>
    </div>
  );
};

const referenceText = (item: DataTableReferenceItem | null | undefined) =>
  item ? [item.label, item.description].filter(Boolean).join(" — ") : "";

export interface DataTableListOption extends DataTableListItem {
  value: string;
}

export type DataTableItemAction<TItem> = DataTableRowAction<TItem> & {
  closeOnClick?: boolean;
  disabled?: (item: TItem) => boolean;
};

export interface DataTableListItemContext<TData> {
  item: DataTableListItem;
  row: TData;
}

export interface DataTableListOptions {
  emptyLabel: ReactNode;
  display?: "list" | "icon" | undefined;
  locale?: string | undefined;
  messages?: DataTableMessageTranslations | undefined;
  visibleCount?: number | undefined;
}

export type DataTableListColumn<TData> = DataTableListOptions & {
  /** Includes items not loaded in the preview; the dropdown only shows supplied items. */
  getTotalCount?: (row: TData) => number;
  /** Optional primary action for items without submenu actions. */
  onItemClick?: (context: DataTableListItemContext<TData>) => void;
  /** Optional secondary actions shown in each item's submenu. */
  itemActions?: readonly DataTableItemAction<DataTableListItemContext<TData>>[];
  actionsLabel?: string;
} & (
    | {
        getItems: (row: TData) => readonly DataTableListItem[];
        getOptions?: never;
        manageLabel?: never;
        onAdd?: never;
        onRemove?: never;
      }
    | {
        /** Editable lists require stable values for selected and available items. */
        getItems: (row: TData) => readonly DataTableListOption[];
        getOptions: (row: TData) => readonly DataTableListOption[];
        manageLabel: string;
        onAdd?: (input: { value: string; row: TData }) => void;
        onRemove?: (input: { value: string; row: TData }) => void;
      }
  );

export interface DataTableListSummaryProps extends DataTableListOptions {
  items: readonly (string | DataTableListItem)[];
  totalCount?: number | undefined;
}

interface EditableDataTableListCellProps extends DataTableListOptions {
  manageLabel: string;
  onAdd?: ((value: string) => void) | undefined;
  onRemove?: ((value: string) => void) | undefined;
  options: readonly DataTableListOption[];
  items: readonly DataTableListOption[];
  totalCount?: number | undefined;
}

interface DataTableListCellActionsProps {
  onItemClick?: ((item: DataTableListItem) => void) | undefined;
  actionsLabel?: string | undefined;
  itemActions?: readonly DataTableItemAction<DataTableListItem>[] | undefined;
}

export type DataTableListCellProps = DataTableListCellActionsProps &
  (
    | EditableDataTableListCellProps
    | (DataTableListSummaryProps & {
        options?: never;
        manageLabel?: never;
        onAdd?: never;
        onRemove?: never;
      })
  );

export interface DataTableDateOptions {
  /** Defaults to the DataTable locale, or English outside a DataTable. */
  locale?: string;
  /** Defaults to UTC. Calendar-only strings retain their date in every zone. */
  timeZone?: string;
  dateStyle?: Intl.DateTimeFormatOptions["dateStyle"];
  emptyLabel?: ReactNode;
  /** Placement of missing or invalid dates, independent of sort direction. */
  nulls?: "first" | "last";
  /** ISO by default; applies to both CSV and JSON exports. */
  exportFormat?: "iso" | "formatted";
}

export interface DataTableDateTimeOptions extends DataTableDateOptions {
  timeStyle?: Intl.DateTimeFormatOptions["timeStyle"];
  hour12?: boolean;
}

type DataTableDateType =
  | { type: "date"; typeOptions?: DataTableDateOptions }
  | { type: "dateTime"; typeOptions?: DataTableDateTimeOptions };

export type DataTableNumberOptions = Omit<
  Intl.NumberFormatOptions,
  "style" | "currency"
> & {
  locale?: string;
  emptyLabel?: ReactNode;
  nulls?: "first" | "last";
  exportFormat?: "raw" | "formatted";
} & (
    | { style?: "decimal" | "percent"; currency?: never }
    | { style: "currency"; currency: string }
  );

export interface DataTableBooleanOptions<TData> {
  /** Optional localized labels for search and formatted exports. */
  trueLabel?: string;
  falseLabel?: string;
  emptyLabel?: ReactNode;
  nulls?: "first" | "last";
  exportFormat?: "raw" | "formatted";
  getAriaLabel?: (row: TData) => string;
  /** Without a callback, the checkbox is read-only. Updates remain caller-owned. */
  onChange?: (input: { value: boolean; row: TData }) => void;
  disabled?: (row: TData) => boolean;
}

type DataTableColumnType<TData> =
  | { type?: undefined; typeOptions?: never }
  | DataTableDateType
  | { type: "number"; typeOptions?: DataTableNumberOptions }
  | { type: "boolean"; typeOptions?: DataTableBooleanOptions<TData> }
  | { type: "reference"; typeOptions: DataTableReferenceOptions<TData> }
  | { type: "list"; typeOptions: DataTableListColumn<TData> };

export type DataTableColDef<TData extends RowData> =
  DataTableBaseColDef<TData> & DataTableColumnType<TData>;

/** A logical field within one visual column. IDs are local to the parent column. */
export type DataTableColumnField<TData extends RowData> = Pick<
  DataTableBaseColDef<TData>,
  | "headerName"
  | "comparator"
  | "sortable"
  | "searchable"
  | "filterable"
  | "filterOptions"
  | "filterValueGetter"
> & {
  id: string;
  valueGetter: NonNullable<DataTableBaseColDef<TData>["valueGetter"]>;
  /** Exclude a field from export without removing it from search or sorting. */
  export?: boolean;
} & DataTableColumnType<TData>;

export interface DataTableFilterOption {
  value: string;
  label: string;
  /** Optional application-owned count (for example, actionable requests). */
  count?: number;
}

export interface DataTableBaseColDef<TData extends RowData> {
  field?: keyof TData & string;
  colId?: string;
  headerName: ReactNode;
  // List columns default to comma-separated labels for search,
  // sorting, and export. Use comparator for count sorting while retaining labels.
  // A valueGetter explicitly overrides that model value; cellRenderer overrides display.
  // Cell value types are intentionally owned and narrowed by each consumer.
  // oxlint-disable-next-line anti-slop/no-unknown-returns
  valueGetter?: (params: DataTableValueGetterParams<TData>) => unknown;
  /** Independently searchable, sortable, and exported values; display stays combined.
   * Sort state and JSON exports use stable IDs such as `learner.email`.
   * Hiding the visual column also hides its fields from export.
   */
  fields?: readonly DataTableColumnField<TData>[];
  valueFormatter?: (params: DataTableCellRendererParams<TData>) => ReactNode;
  cellRenderer?: (params: DataTableCellRendererParams<TData>) => ReactNode;
  sortable?: boolean;
  // oxlint-disable anti-slop/no-unknown-parameters
  comparator?: (
    left: unknown,
    right: unknown,
    leftData: TData,
    rightData: TData,
  ) => number;
  // oxlint-enable anti-slop/no-unknown-parameters
  searchable?: boolean;
  /** Typed filters are inferred from the column type. Parent false disables all fields. */
  filterable?: boolean;
  /** Offer a multi-select filter instead of free text; values match the model value. */
  filterOptions?: readonly DataTableFilterOption[];
  /** A stable scalar value for filtering, independent of display/search/export. */
  filterValueGetter?: DataTableBaseColDef<TData>["valueGetter"];
  hideable?: boolean;
  resizable?: boolean;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  truncate?: boolean;
}

export interface DataTableStatus {
  loading?: boolean;
  error?: ReactNode;
  empty?: ReactNode;
}

export type DataTableRowAction<TData> = {
  id?: string;
  name: string;
  icon?: ReactNode;
  variant?: "default" | "destructive";
  onClick: (data: TData) => void;
  visible?: (data: TData) => boolean;
};

export type DataTableBulkAction<TData> = DataTableRowAction<TData[]>;

export type DataTableGroupAction = Omit<DataTableRowAction<string>, "id">;

export interface DataTableGroupingField<TData> {
  id: string;
  label: string;
  getGroupId: (row: TData) => string;
  getRowGroupIds?: (row: TData) => readonly string[];
  getGroupIds?: () => readonly string[];
  renderGroupLabel?: (groupId: string, rows: TData[]) => ReactNode;
  renderEmptyGroup?: (groupId: string) => ReactNode;
  onMoveToGroup?: (row: TData, groupId: string) => void;
  actionsLabel?: string;
  actions?: readonly DataTableGroupAction[];
}

export interface DataTableGroupingFeature<TData> {
  fields: readonly DataTableGroupingField<TData>[];
  initial?: readonly string[];
  getRowLabel?: (row: TData) => string;
}

export type DataTablePaginationFeature =
  | false
  | { mode: "client"; pageSizes?: readonly number[] }
  | { mode: "server"; rowCount: number; pageSizes?: readonly number[] };

export interface DataTableVirtualizationOptions {
  /** "page" uses window scrolling; "internal" fills a height-constrained flex column. Defaults to "table" (capped viewport). */
  scroll?: "table" | "internal" | "page";
  /** Maximum viewport height in pixels for "table" mode only. Defaults to 480. */
  height?: number;
  /** Initial row height in pixels, before measuring. Defaults to 64. */
  estimateRowHeight?: number;
  /** Extra rows rendered on each side of the viewport. Defaults to 5. */
  overscan?: number;
}

export interface DataTableExportAction {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** The app owns fetching, authorization, field selection, and downloading. */
  onExport: () => void | Promise<void>;
}

export interface DataTableExportFeature {
  baseName: string;
  /** Defaults to all filtered, sorted rows. Both scopes use only loaded rows. */
  scope?: "currentPage" | "filteredRows";
  /** Set false to offer only app-provided actions. Defaults to true. */
  builtIn?: boolean;
  actions?: readonly DataTableExportAction[];
  // App callbacks may throw arbitrary values; the app owns error classification.
  // oxlint-disable-next-line anti-slop/no-unknown-parameters
  onError?: (error: unknown, action: DataTableExportAction) => void;
}

export interface DataTableGalleryFeature<TData> {
  name: string;
  description?: string;
  /** Column IDs in display order. Custom cell renderers own their presentation. */
  tags?: readonly string[];
  /** Legacy single-tag configuration. Used when tags is not supplied. */
  tag?: string;
  tagIcon?: ReactNode;
  /** Optional cover image. Missing or failed images leave a text-only card. */
  image?: {
    getSrc: (row: TData) => string | null | undefined;
    /** Omit for a decorative image; the card title already identifies the row. */
    getAlt?: (row: TData) => string;
  };
}

export interface DataTableFeatures<TData> {
  toolbar?:
    | false
    | {
        /** Additional `MenubarMenu` controls rendered at the start of the toolbar. */
        items: ReactNode;
      };
  search?: boolean;
  filtering?: boolean;
  sorting?: boolean;
  /** Disabled by default. Opt in to client- or server-side pagination. */
  pagination?: DataTablePaginationFeature;
  /** Opt in to windowing flat table rows. Gallery, grouping, and drag keep their normal rendering. */
  /** Defaults to automatic virtualization at 100 displayed rows. Set false to opt out. */
  virtualization?: boolean | DataTableVirtualizationOptions;
  columnVisibility?: boolean;
  selection?:
    | false
    | {
        getRowId?: (row: TData) => string;
        isRowSelectable?: (row: TData) => boolean;
        onSelectionChange?: (rows: TData[]) => void;
        bulkActions?:
          | false
          | { label?: string; items: readonly DataTableBulkAction<TData>[] };
      };
  rowActions?:
    false | { label?: string; items: readonly DataTableRowAction<TData>[] };
  export?: false | DataTableExportFeature;
  gallery?: false | DataTableGalleryFeature<TData>;
  grouping?: false | DataTableGroupingFeature<TData>;
  reordering?:
    | false
    | {
        onReorder: (rows: TData[]) => void;
        getRowLabel?: (row: TData) => string;
        handleLabel?: string;
      };
  refresh?: false | (() => void);
}

export type DataTableMessages = PaginationMessages & {
  actions: string;
  addItem: string;
  empty: string;
  loading: string;
  filter: string;
  filters: string;
  filtersClear: string;
  filterClear: string;
  filterApply: string;
  filterValue: string;
  filterOperator: string;
  filterContains: string;
  filterEquals: string;
  filterStartsWith: string;
  filterEndsWith: string;
  filterMin: string;
  filterMax: string;
  filterFrom: string;
  filterTo: string;
  filterTrue: string;
  filterFalse: string;
  filterInvalid: string;
  export: string;
  exportCsv: string;
  exportJson: string;
  exportFailed?: string;
  refresh: string;
  view: string;
  tableView: string;
  galleryView: string;
  columns: string;
  groupBy: string;
  sortAsc: string;
  sortDesc: string;
  sortClear: string;
  sortBy: string;
  hideColumn: string;
  reorder: string;
  removeItem: string;
  moveUp: string;
  moveDown: string;
  resizeColumn: (column: string) => string;
  listDetails: string;
  selectAllRows: string;
  selectRow: string;
  selected: string;
};

export type DataTableMessageOverrides = Partial<DataTableMessages>;
export type DataTableMessageTranslations = Partial<
  Record<string, DataTableMessageOverrides>
>;

const messages = {
  en: {
    ...paginationMessages("en"),
    actions: "Actions",
    addItem: "Add item...",
    empty: "No results.",
    loading: "Loading...",
    filter: "Filter results...",
    filters: "Filters",
    filtersClear: "Clear all filters",
    filterClear: "Clear filter",
    filterApply: "Apply filter",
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
    export: "Export",
    exportCsv: "CSV",
    exportJson: "JSON",
    exportFailed: "Export failed. Please try again.",
    refresh: "Refresh",
    view: "View",
    tableView: "Table",
    galleryView: "Gallery",
    columns: "Columns",
    groupBy: "Group by",
    sortAsc: "Ascending",
    sortDesc: "Descending",
    sortClear: "Clear sorting",
    sortBy: "Sort by",
    hideColumn: "Hide column",
    reorder: "Drag to reorder",
    removeItem: "Remove",
    moveUp: "Move up",
    moveDown: "Move down",
    resizeColumn: (column: string) => `Resize ${column} column`,
    listDetails: "View all items",
    selectAllRows: "Select all rows on this page",
    selectRow: "Select row",
    selected: "Selected",
  },
  fr: {
    ...paginationMessages("fr"),
    actions: "Actions",
    addItem: "Ajouter un élément...",
    empty: "Aucun résultat.",
    loading: "Chargement...",
    filter: "Filtrer les résultats...",
    filters: "Filtres",
    filtersClear: "Effacer tous les filtres",
    filterClear: "Effacer le filtre",
    filterApply: "Appliquer le filtre",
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
    export: "Exporter",
    exportCsv: "CSV",
    exportJson: "JSON",
    exportFailed: "L’exportation a échoué. Veuillez réessayer.",
    refresh: "Rafraîchir",
    view: "Affichage",
    tableView: "Tableau",
    galleryView: "Galerie",
    columns: "Colonnes",
    groupBy: "Grouper par",
    sortAsc: "Croissant",
    sortDesc: "Décroissant",
    sortClear: "Effacer le tri",
    sortBy: "Trier par",
    hideColumn: "Masquer la colonne",
    reorder: "Glisser pour réordonner",
    removeItem: "Retirer",
    moveUp: "Déplacer vers le haut",
    moveDown: "Déplacer vers le bas",
    resizeColumn: (column: string) => `Redimensionner la colonne ${column}`,
    listDetails: "Afficher tous les éléments",
    selectAllRows: "Sélectionner toutes les lignes de cette page",
    selectRow: "Sélectionner la ligne",
    selected: "Sélectionnés",
  },
} as const satisfies Record<"en" | "fr", DataTableMessages>;

export const dataTableMessages = (
  locale = "en",
  translations?: DataTableMessageTranslations,
) => ({
  ...(locale.startsWith("fr") ? messages.fr : messages.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

export interface DataTableProps<TData extends RowData> {
  className?: string;
  classNames?: DataTableClassNames;
  rowData: readonly TData[];
  columnDefs: readonly DataTableColDef<TData>[];
  getRowId?: (row: TData) => string;
  state?: DataTablePublicState;
  initialState?: Partial<DataTablePublicState> & {
    /** Initial visibility defaults; saved user preferences take precedence. */
    columnVisibility?: Readonly<Record<string, boolean>>;
    /** Initial view only; a saved user preference takes precedence. */
    view?: DataTableView;
  };
  locale?: string;
  onStateChange?: (state: DataTablePublicState) => void;
  status?: DataTableStatus;
  features?: DataTableFeatures<TData>;
  onRowClicked?: (row: TData) => void;
  messages?: DataTableMessageTranslations;
}

export interface DataTableColumn<TData extends RowData> {
  id: string;
  colDef: DataTableColDef<TData>;
  width: number;
}

export interface DataTableModelRow<TData extends RowData> {
  id: string;
  data: TData;
  index: number;
  values: ReadonlyMap<string, unknown>;
}

export interface DataTableModel<TData extends RowData> {
  columns: readonly DataTableColumn<TData>[];
  visibleColumns: readonly DataTableColumn<TData>[];
  rows: readonly DataTableModelRow<TData>[];
  filteredRows: readonly DataTableModelRow<TData>[];
  sortedRows: readonly DataTableModelRow<TData>[];
  pageRows: readonly DataTableModelRow<TData>[];
  pageCount: number;
  totalRows: number;
}

const DEFAULT_MIN_WIDTH = 96;
const DEFAULT_WIDTH = 208;
const DEFAULT_MAX_WIDTH = 640;
const DEFAULT_QUERY: DataTablePublicState = {
  page: 0,
  pageSize: DEFAULT_PAGE_SIZE,
};

const DEFAULT_UI_STATE: DataTableUiState = {
  columnVisibility: {},
  columnSizing: {},
  rowSelection: {},
  grouping: [],
  collapsedGroups: {},
  view: "table",
};

const persistedUiFromState = (
  state: DataTableUiState,
): DataTablePersistedUiState => ({
  columnVisibility: state.columnVisibility,
  columnSizing: state.columnSizing,
  grouping: state.grouping,
  view: state.view,
});

const transientUiFromState = (
  state: DataTableUiState,
): DataTableTransientUiState => ({
  rowSelection: state.rowSelection,
  collapsedGroups: state.collapsedGroups,
});

const clampWidth = <TData extends RowData>(
  column: DataTableColDef<TData>,
  width: number,
) =>
  Math.min(
    column.maxWidth ?? DEFAULT_MAX_WIDTH,
    Math.max(column.minWidth ?? DEFAULT_MIN_WIDTH, width),
  );

export const normalizeDataTableColumns = <TData extends RowData>(
  columnDefs: readonly DataTableColDef<TData>[],
  columnSizing: Readonly<Record<string, number>> = {},
): DataTableColumn<TData>[] => {
  const ids = new Set<string>();
  const columns = columnDefs.map((colDef) => {
    const id = colDef.field ?? colDef.colId;
    if (!id) {
      throw new Error("DataTable columns require a field or colId");
    }
    if (ids.has(id)) {
      throw new Error(`DataTable column IDs must be unique: ${id}`);
    }
    ids.add(id);
    return {
      id,
      colDef,
      width: clampWidth(
        colDef,
        columnSizing[id] ?? colDef.width ?? DEFAULT_WIDTH,
      ),
    };
  });
  for (const column of columns) {
    for (const field of column.colDef.fields ?? []) {
      const id = `${column.id}.${field.id}`;
      if (!field.id || ids.has(id)) {
        throw new Error(
          `DataTable field IDs must be nonempty and unique: ${id}`,
        );
      }
      ids.add(id);
    }
  }
  return columns;
};

const getDataTableFieldColumns = <TData extends RowData>(
  column: DataTableColumn<TData>,
): DataTableColumn<TData>[] =>
  (column.colDef.fields ?? []).map(({ id, export: _export, ...colDef }) => ({
    id: `${column.id}.${id}`,
    colDef: { ...colDef, colId: `${column.id}.${id}` },
    width: column.width,
  }));

/** Resolve logical sort targets without adding visual columns. */
export const getDataTableSortColumns = <TData extends RowData>(
  columns: readonly DataTableColumn<TData>[],
): DataTableColumn<TData>[] =>
  columns.flatMap((column) =>
    column.colDef.sortable === false
      ? []
      : (column.colDef.fields?.length
          ? getDataTableFieldColumns(column)
          : [column]
        ).filter(({ colDef }) => colDef.sortable !== false),
  );

/** Expand only visible columns, retaining field labels and typed export formats. */
export const getDataTableExportColumns = <TData extends RowData>(
  visibleColumns: readonly DataTableColumn<TData>[],
): DataTableColumn<TData>[] =>
  visibleColumns.flatMap((column) =>
    column.colDef.fields?.length
      ? getDataTableFieldColumns(column).filter(
          (_field, index) => column.colDef.fields?.[index]?.export !== false,
        )
      : [column],
  );

export const getDataTableWidth = <TData extends RowData>(
  columns: readonly DataTableColumn<TData>[],
  utilityColumns = 0,
) =>
  columns.reduce((total, column) => total + column.width, 0) +
  utilityColumns * 40;

export const buildDataTableRows = <TData extends RowData>(
  rowData: readonly TData[],
  columns: readonly DataTableColumn<TData>[],
  getRowId?: (row: TData) => string,
): DataTableModelRow<TData>[] => {
  const ids = new Set<string>();
  return rowData.map((data, index) => {
    const id = getRowId?.(data) ?? String(index);
    if (ids.has(id)) throw new Error(`DataTable row IDs must be unique: ${id}`);
    ids.add(id);
    return {
      id,
      data,
      index,
      values: new Map(
        columns
          .flatMap((column) => [column, ...getDataTableFieldColumns(column)])
          .map((column) => {
            const { colDef } = column;
            const value = colDef.valueGetter
              ? colDef.valueGetter({ data, rowId: id, rowIndex: index, colDef })
              : colDef.type === "list"
                ? colDef.typeOptions
                    .getItems(data)
                    .map((item) => item.label)
                    .join(", ")
                : colDef.type === "reference"
                  ? referenceText(colDef.typeOptions.getItem(data))
                  : colDef.field
                    ? data[colDef.field]
                    : undefined;
            return [column.id, value];
          }),
      ),
    };
  });
};

const CalendarDate = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/),
  Schema.makeFilter((value) =>
    Option.exists(
      DateTime.make(value),
      (date) => DateTime.formatIsoDateUtc(date) === value,
    ),
  ),
).annotate({ identifier: "DataTableCalendarDate" });

const InstantString = Schema.String.check(
  Schema.isPattern(
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/,
  ),
  Schema.makeFilter((value) => Schema.is(CalendarDate)(value.slice(0, 10))),
).annotate({ identifier: "DataTableInstantString" });

const DateInput = Schema.Union([
  Schema.Date,
  Schema.Int,
  CalendarDate,
  InstantString,
]).annotate({
  identifier: "DataTableDateInput",
});
const decodeDateInput = Schema.decodeUnknownOption(DateInput);

// The model deliberately retains the original value for consumer formatters/comparators.
// This is the schema decoding boundary for untyped column values.
// oxlint-disable-next-line anti-slop/no-unknown-parameters
const resolveDate = (value: unknown, type: DataTableDateType["type"]) =>
  Option.getOrUndefined(
    Option.flatMap(decodeDateInput(value), (input) => {
      const calendarOnly = Schema.is(CalendarDate)(input);
      if (calendarOnly && type === "dateTime") return Option.none();
      return Option.map(DateTime.make(input), (instant) => ({
        instant,
        calendarOnly,
      }));
    }),
  );

const formatDateValue = (
  date: NonNullable<ReturnType<typeof resolveDate>>,
  column: DataTableDateType,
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

const dateIsoValue = (date: NonNullable<ReturnType<typeof resolveDate>>) =>
  date.calendarOnly
    ? DateTime.formatIsoDateUtc(date.instant)
    : DateTime.formatIso(date.instant);

const NumberValue = Schema.Finite.annotate({
  identifier: "DataTableNumberValue",
});
const BooleanValue = Schema.Boolean.annotate({
  identifier: "DataTableBooleanValue",
});
const decodeNumberValue = Schema.decodeUnknownOption(NumberValue);
const decodeBooleanValue = Schema.decodeUnknownOption(BooleanValue);

const formatNumberValue = (
  value: number,
  options: DataTableNumberOptions = {},
  defaultLocale = "en",
) => {
  const {
    locale,
    emptyLabel: _emptyLabel,
    nulls: _nulls,
    exportFormat: _exportFormat,
    ...format
  } = options;
  return new Intl.NumberFormat(locale ?? defaultLocale, format).format(value);
};

const scalarText = Schema.is(
  Schema.Union([
    Schema.String,
    Schema.Finite,
    Schema.Boolean,
    Schema.BigInt,
    Schema.Symbol,
  ]),
);

// Keep scalar/custom formatting, but give records and circular values meaningful text.
const dataTableValueText = <Value,>(value: Value): string =>
  value == null
    ? ""
    : scalarText(value)
      ? String(value)
      : Formatter.format(value);

const booleanLabel = <TData,>(
  value: boolean,
  options?: DataTableBooleanOptions<TData>,
) => (value ? options?.trueLabel : options?.falseLabel);

// Columns without a built-in scalar type retain their original export values.
// oxlint-disable-next-line anti-slop/no-unknown-returns
export const getDataTableExportValue = <TData extends RowData>(
  row: DataTableModelRow<TData>,
  column: DataTableColumn<TData>,
  locale = "en",
) => {
  const value = row.values.get(column.id);
  const colDef = column.colDef;
  if (colDef.type === "number") {
    const number = Option.getOrUndefined(decodeNumberValue(value));
    if (number === undefined) return null;
    return colDef.typeOptions?.exportFormat === "formatted"
      ? formatNumberValue(number, colDef.typeOptions, locale)
      : number;
  }
  if (colDef.type === "boolean") {
    const boolean = Option.getOrUndefined(decodeBooleanValue(value));
    if (boolean === undefined) return null;
    return colDef.typeOptions?.exportFormat === "formatted"
      ? (booleanLabel(boolean, colDef.typeOptions) ?? String(boolean))
      : boolean;
  }
  if (colDef.type !== "date" && colDef.type !== "dateTime") return value;
  const date = resolveDate(value, colDef.type);
  if (!date) return null;
  return colDef.typeOptions?.exportFormat === "formatted"
    ? formatDateValue(date, colDef, locale)
    : dateIsoValue(date);
};

export const filterDataTableRows = <TData extends RowData>(
  rows: readonly DataTableModelRow<TData>[],
  columns: readonly DataTableColumn<TData>[],
  globalFilter: string,
  locale = "en",
): DataTableModelRow<TData>[] => {
  const query = globalFilter.trim().toLocaleLowerCase();
  if (!query) return [...rows];
  const searchable = columns.flatMap((column) =>
    column.colDef.searchable === false
      ? []
      : (column.colDef.fields?.length
          ? getDataTableFieldColumns(column)
          : [column]
        ).filter(({ colDef }) => colDef.searchable !== false),
  );
  return rows.filter((row) =>
    searchable.some((column) => {
      const value = row.values.get(column.id);
      const colDef = column.colDef;
      let text = dataTableValueText(value);
      if (colDef.type === "date" || colDef.type === "dateTime") {
        const date = resolveDate(value, colDef.type);
        text = date
          ? `${formatDateValue(date, colDef, locale)} ${dateIsoValue(date)}`
          : "";
      } else if (colDef.type === "number") {
        const number = Option.getOrUndefined(decodeNumberValue(value));
        text =
          number === undefined
            ? ""
            : `${formatNumberValue(number, colDef.typeOptions, locale)} ${number}`;
      } else if (colDef.type === "boolean") {
        const boolean = Option.getOrUndefined(decodeBooleanValue(value));
        text =
          boolean === undefined
            ? ""
            : `${booleanLabel(boolean, colDef.typeOptions) ?? ""} ${boolean}`;
      }
      return text.toLocaleLowerCase().includes(query);
    }),
  );
};

export const getDataTableFilterColumns = <TData extends RowData>(
  columns: readonly DataTableColumn<TData>[],
): DataTableColumn<TData>[] =>
  columns.flatMap((column) =>
    column.colDef.filterable === false
      ? []
      : (column.colDef.fields?.length
          ? getDataTableFieldColumns(column)
          : [column]
        ).filter(({ colDef }) => colDef.filterable !== false),
  );

const getDataTableFilterKind = <TData extends RowData>({
  colDef,
}: DataTableColumn<TData>) =>
  colDef.filterOptions || colDef.type === "list"
    ? "values"
    : colDef.type === "number"
      ? "number"
      : colDef.type === "date" || colDef.type === "dateTime"
        ? "date"
        : colDef.type === "boolean"
          ? "boolean"
          : "text";

const getDataTableFilterOptions = <TData extends RowData>(
  rows: readonly DataTableModelRow<TData>[],
  column: DataTableColumn<TData>,
): readonly DataTableFilterOption[] => {
  const { colDef } = column;
  if (colDef.filterOptions) return colDef.filterOptions;
  const options = new Map<string, { value: string; label: string }>();
  if (colDef.type === "list") {
    for (const row of rows) {
      for (const item of colDef.typeOptions.getItems(row.data)) {
        const value = item.value ?? item.label;
        options.set(value, { value, label: item.label });
      }
    }
  }
  return [...options.values()].sort((left, right) =>
    left.label.localeCompare(right.label),
  );
};

/** AND across columns, OR within a multi-select filter. Unknown/stale IDs are ignored. */
export const filterDataTableColumnRows = <TData extends RowData>(
  rows: readonly DataTableModelRow<TData>[],
  columns: readonly DataTableColumn<TData>[],
  filters: readonly ColumnFilter[],
): DataTableModelRow<TData>[] => {
  const byId = new Map(
    getDataTableFilterColumns(columns).map((column) => [column.id, column]),
  );
  return rows.filter((row) =>
    filters.every((filter) => {
      const column = byId.get(filter.id);
      if (!column || getDataTableFilterKind(column) !== filter.kind)
        return true;
      const value = column.colDef.filterValueGetter
        ? column.colDef.filterValueGetter({
            data: row.data,
            rowId: row.id,
            rowIndex: row.index,
            colDef: column.colDef,
          })
        : row.values.get(column.id);
      switch (filter.kind) {
        case "text": {
          const text = dataTableValueText(value).toLocaleLowerCase();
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
        }
        case "number": {
          const number = Option.getOrUndefined(decodeNumberValue(value));
          return (
            number !== undefined &&
            (filter.min === undefined || number >= filter.min) &&
            (filter.max === undefined || number <= filter.max)
          );
        }
        case "date": {
          const date = resolveDate(
            value,
            column.colDef.type === "dateTime" ? "dateTime" : "date",
          );
          if (!date) return false;
          const day = DateTime.formatIsoDateUtc(date.instant);
          return (
            (filter.from === undefined || day >= filter.from) &&
            (filter.to === undefined || day <= filter.to)
          );
        }
        case "boolean":
          return (
            Option.getOrUndefined(decodeBooleanValue(value)) === filter.value
          );
        case "values": {
          const values =
            column.colDef.type === "list"
              ? column.colDef.typeOptions
                  .getItems(row.data)
                  .map((item) => item.value ?? item.label)
              : [dataTableValueText(value)];
          return filter.values.some((selected) => values.includes(selected));
        }
      }
    }),
  );
};

export const sortDataTableRows = <TData extends RowData>(
  rows: readonly DataTableModelRow<TData>[],
  columns: readonly DataTableColumn<TData>[],
  sorting: NonNullable<QueryType["sort"]>,
): DataTableModelRow<TData>[] => {
  const byId = new Map(
    [...columns, ...getDataTableSortColumns(columns)].map((column) => [
      column.id,
      column,
    ]),
  );
  return rows
    .map((row, stableIndex) => ({ row, stableIndex }))
    .sort((left, right) => {
      for (const sort of sorting) {
        const column = byId.get(sort.id);
        if (!column) continue;
        const leftValue = left.row.values.get(sort.id);
        const rightValue = right.row.values.get(sort.id);
        const colDef = column.colDef;
        if (
          !colDef.comparator &&
          (colDef.type === "number" || colDef.type === "boolean")
        ) {
          const leftScalar =
            colDef.type === "number"
              ? Option.getOrUndefined(decodeNumberValue(leftValue))
              : Option.getOrUndefined(
                  Option.map(decodeBooleanValue(leftValue), Number),
                );
          const rightScalar =
            colDef.type === "number"
              ? Option.getOrUndefined(decodeNumberValue(rightValue))
              : Option.getOrUndefined(
                  Option.map(decodeBooleanValue(rightValue), Number),
                );
          if (leftScalar === undefined || rightScalar === undefined) {
            if (leftScalar === undefined && rightScalar === undefined) continue;
            const nullOrder = colDef.typeOptions?.nulls === "first" ? -1 : 1;
            return leftScalar === undefined ? nullOrder : -nullOrder;
          }
          const comparison = leftScalar - rightScalar;
          if (comparison !== 0)
            return sort.direction === "desc" ? -comparison : comparison;
          continue;
        }
        if (
          !colDef.comparator &&
          (colDef.type === "date" || colDef.type === "dateTime")
        ) {
          const leftDate = resolveDate(leftValue, colDef.type);
          const rightDate = resolveDate(rightValue, colDef.type);
          if (!leftDate || !rightDate) {
            if (!leftDate && !rightDate) continue;
            const nullOrder = colDef.typeOptions?.nulls === "first" ? -1 : 1;
            return !leftDate ? nullOrder : -nullOrder;
          }
          const comparison =
            DateTime.toEpochMillis(leftDate.instant) -
            DateTime.toEpochMillis(rightDate.instant);
          if (comparison !== 0)
            return sort.direction === "desc" ? -comparison : comparison;
          continue;
        }
        const comparison = column.colDef.comparator
          ? column.colDef.comparator(
              leftValue,
              rightValue,
              left.row.data,
              right.row.data,
            )
          : Object.is(leftValue, rightValue)
            ? 0
            : leftValue === null || leftValue === undefined
              ? 1
              : rightValue === null || rightValue === undefined
                ? -1
                : Schema.is(Schema.Finite)(leftValue) &&
                    Schema.is(Schema.Finite)(rightValue)
                  ? leftValue - rightValue
                  : dataTableValueText(leftValue).localeCompare(
                      dataTableValueText(rightValue),
                      undefined,
                      { numeric: true, sensitivity: "base" },
                    );
        if (comparison !== 0)
          return sort.direction === "desc" ? -comparison : comparison;
      }
      return left.stableIndex - right.stableIndex;
    })
    .map(({ row }) => row);
};

export const paginateDataTableRows = <TData extends RowData>(
  rows: readonly DataTableModelRow<TData>[],
  pagination: Pick<QueryType, "page" | "pageSize">,
): DataTableModelRow<TData>[] => {
  const pageSize = Math.max(1, pagination.pageSize);
  const lastPageIndex = Math.max(0, Math.ceil(rows.length / pageSize) - 1);
  const pageIndex = Math.min(lastPageIndex, Math.max(0, pagination.page));
  const start = pageIndex * pageSize;
  return rows.slice(start, start + pageSize);
};

const sameDataTableState = (left: DataTableState, right: DataTableState) =>
  left.page === right.page &&
  left.pageSize === right.pageSize &&
  left.globalFilter === right.globalFilter &&
  left.filters === right.filters &&
  left.sort === right.sort &&
  left.columnVisibility === right.columnVisibility &&
  left.columnSizing === right.columnSizing &&
  left.rowSelection === right.rowSelection &&
  left.grouping === right.grouping &&
  left.collapsedGroups === right.collapsedGroups &&
  left.view === right.view;

export const reorderDataTableRows = <TData extends RowData>(
  rows: readonly DataTableModelRow<TData>[],
  sourceRowId: string,
  targetRowId: string,
): TData[] => {
  const sourceIndex = rows.findIndex((row) => row.id === sourceRowId);
  const targetIndex = rows.findIndex((row) => row.id === targetRowId);
  const reordered = rows.map((row) => row.data);
  if (sourceIndex === -1 || targetIndex === -1 || sourceIndex === targetIndex) {
    return reordered;
  }
  const [source] = reordered.splice(sourceIndex, 1);
  if (source) reordered.splice(targetIndex, 0, source);
  return reordered;
};

type ResolvedConfig<TData extends RowData> = {
  getRowId?: ((row: TData) => string) | undefined;
  onStateChange?: ((state: DataTablePublicState) => void) | undefined;
  onUiStateChange: (state: DataTableUiState) => void;
  status: DataTableStatus;
  features: DataTableFeatures<TData>;
  onRowClicked?: ((row: TData) => void) | undefined;
  labels: DataTableMessages;
  locale: string;
};

type PointerDragState = {
  pointerId: number;
  rowId: string;
  label: string;
  startX: number;
  startY: number;
  active: boolean;
};

type DataTableStore<TData extends RowData> = {
  rowData: readonly TData[];
  columnDefs: readonly DataTableColDef<TData>[];
  config: ResolvedConfig<TData>;
  state: DataTableState;
  controlledState?: DataTablePublicState | undefined;
  model: DataTableModel<TData>;
};

type TableAtom<TData extends RowData> = Atom.Writable<DataTableStore<TData>>;

const RowIdContext = createContext<string | null>(null);
const ColumnIdContext = createContext<string | null>(null);

const useRequiredId = (context: typeof RowIdContext) => {
  const id = useContext(context);
  if (!id) throw new Error("DataTable internal ID context is missing");
  return id;
};

const getGroupDropKey = (fieldId: string, groupId: string) =>
  `${encodeURIComponent(fieldId)}:${encodeURIComponent(groupId)}`;

const parseGroupDropKey = (key: string) => {
  const separator = key.indexOf(":");
  if (separator === -1) return null;
  return {
    fieldId: decodeURIComponent(key.slice(0, separator)),
    groupId: decodeURIComponent(key.slice(separator + 1)),
  };
};

const findTableDragTarget = (
  elements: Element[],
  selector: "[data-table-group]" | "[data-table-row]",
  root: HTMLElement | null,
) => {
  for (const element of elements) {
    const target = element.closest(selector);
    if (target instanceof HTMLElement && root?.contains(target)) return target;
  }
  return null;
};

const clearDragPresentation = (root: HTMLElement | null) => {
  root
    ?.querySelectorAll<HTMLElement>(
      "[data-drag-source], [data-drop-target], [data-drop-position]",
    )
    .forEach((element) => {
      element.removeAttribute("data-drag-source");
      element.removeAttribute("data-drop-target");
      element.removeAttribute("data-drop-position");
    });
};

const resolveConfig = <TData extends RowData>(
  props: DataTableProps<TData>,
  onUiStateChange: (state: DataTableUiState) => void,
): ResolvedConfig<TData> => {
  const features = props.features ?? {};
  const selection = features.selection;
  const getRowId =
    (selection && selection.getRowId) || props.getRowId || undefined;
  if ((selection || features.reordering) && !getRowId) {
    throw new Error(
      "DataTable requires getRowId when selection or reordering is enabled",
    );
  }
  return {
    getRowId,
    onStateChange: props.onStateChange,
    onUiStateChange,
    status: props.status ?? {},
    features,
    onRowClicked: props.onRowClicked,
    labels: dataTableMessages(props.locale, props.messages),
    locale: props.locale ?? "en",
  };
};

// Include absent optional fields so controlled URL state clears previous values.
const queryFromState = (state: DataTablePublicState): DataTablePublicState => ({
  page: state.page,
  pageSize: state.pageSize,
  globalFilter: state.globalFilter,
  filters: state.filters,
  sort: state.sort,
});

const uiFromState = (state: DataTableState): DataTableUiState => ({
  columnVisibility: state.columnVisibility,
  columnSizing: state.columnSizing,
  rowSelection: state.rowSelection,
  grouping: state.grouping,
  collapsedGroups: state.collapsedGroups,
  view: state.view,
});

const sameUiState = (left: DataTableUiState, right: DataTableUiState) =>
  left.columnVisibility === right.columnVisibility &&
  left.columnSizing === right.columnSizing &&
  left.rowSelection === right.rowSelection &&
  left.grouping === right.grouping &&
  left.collapsedGroups === right.collapsedGroups &&
  left.view === right.view;

const sameQueryState = (left: QueryType, right: QueryType) =>
  left.page === right.page &&
  left.pageSize === right.pageSize &&
  left.globalFilter === right.globalFilter &&
  left.filters === right.filters &&
  left.sort === right.sort;

const initialPublicState = <TData extends RowData>(
  props: DataTableProps<TData>,
  uiState: DataTableUiState,
): DataTableState => ({
  ...queryFromState(props.state ?? { ...DEFAULT_QUERY, ...props.initialState }),
  ...uiState,
});

type ModelSource<TData extends RowData> = Pick<
  DataTableStore<TData>,
  "columnDefs" | "config" | "rowData" | "state"
>;

const buildDataTableModel = <TData extends RowData>(
  store: ModelSource<TData>,
): DataTableModel<TData> => {
  const columns = normalizeDataTableColumns(
    store.columnDefs,
    store.state.columnSizing,
  );
  const selection = store.config.features.selection;
  const rowId =
    (selection && selection.getRowId) || store.config.getRowId || undefined;
  const rows = buildDataTableRows(store.rowData, columns, rowId);
  const pagination = store.config.features.pagination ?? false;
  const server = pagination !== false && pagination.mode === "server";
  const filteredRows = server
    ? [...rows]
    : filterDataTableColumnRows(
        filterDataTableRows(
          rows,
          columns,
          store.state.globalFilter ?? "",
          store.config.locale,
        ),
        columns,
        store.state.filters ?? [],
      );
  const sortedRows = server
    ? filteredRows
    : sortDataTableRows(filteredRows, columns, store.state.sort ?? []);
  const pageRows =
    pagination === false || server
      ? sortedRows
      : paginateDataTableRows(sortedRows, store.state);
  const totalRows = server ? pagination.rowCount : sortedRows.length;
  return {
    columns,
    visibleColumns: columns.filter(
      ({ id }) => store.state.columnVisibility[id] !== false,
    ),
    rows,
    filteredRows,
    sortedRows,
    pageRows,
    pageCount: pagination
      ? Math.max(1, Math.ceil(totalRows / Math.max(1, store.state.pageSize)))
      : 1,
    totalRows,
  };
};

const useTableAtom = <TData extends RowData>(tableAtom: TableAtom<TData>) =>
  useAtom(tableAtom);

const changeState = <TData extends RowData>(
  setStore: (
    update: (store: DataTableStore<TData>) => DataTableStore<TData>,
  ) => void,
  update: (state: DataTableState) => DataTableState,
) => {
  setStore((store) => {
    const proposed = update(store.state);
    const query = queryFromState(proposed);
    if (!sameQueryState(query, store.state)) {
      store.config.onStateChange?.(query);
    }
    const uiState = uiFromState(proposed);
    if (!sameUiState(uiState, store.state)) {
      store.config.onUiStateChange(uiState);
    }
    const state = store.controlledState
      ? { ...proposed, ...queryFromState(store.controlledState) }
      : proposed;
    if (sameDataTableState(state, store.state)) return store;
    const next = { ...store, state };
    return { ...next, model: buildDataTableModel(next) };
  });
};

const deriveModel = <TData extends RowData>(
  store: DataTableStore<TData>,
): DataTableModel<TData> => store.model;

type GroupSection<TData extends RowData> = {
  key: string;
  groupId: string;
  depth: number;
  field: DataTableGroupingField<TData>;
  rows: DataTableModelRow<TData>[];
  children: GroupSection<TData>[];
};

export const groupDataTableRows = <TData extends RowData>(
  rows: readonly DataTableModelRow<TData>[],
  fields: readonly DataTableGroupingField<TData>[],
  depth = 0,
  parentKey = "",
): GroupSection<TData>[] => {
  const field = fields[0];
  if (!field) return [];
  const groups = new Map<string, DataTableModelRow<TData>[]>();
  field.getGroupIds?.().forEach((id) => groups.set(id, []));
  rows.forEach((row) => {
    const ids = field.getRowGroupIds?.(row.data) ?? [
      field.getGroupId(row.data),
    ];
    ids.forEach((id) => {
      const group = groups.get(id);
      if (group) group.push(row);
      else groups.set(id, [row]);
    });
  });
  return Array.from(groups, ([groupId, groupRows]) => {
    const segment = `${encodeURIComponent(field.id)}:${encodeURIComponent(groupId)}`;
    const key = `${parentKey}${parentKey ? "/" : ""}${segment}`;
    return {
      key,
      groupId,
      depth,
      field,
      rows: groupRows,
      children: groupDataTableRows(groupRows, fields.slice(1), depth + 1, key),
    };
  });
};

export const getDataTableSelectableRows = <TData extends RowData>(
  model: DataTableModel<TData>,
  grouped: boolean,
  isRowSelectable?: (row: TData) => boolean,
) =>
  (grouped ? model.sortedRows : model.pageRows).filter(
    (row) => isRowSelectable?.(row.data) ?? true,
  );

const getActiveGrouping = <TData extends RowData>(
  store: DataTableStore<TData>,
) => {
  const grouping = store.config.features.grouping;
  if (!grouping) return [];
  return store.state.grouping.flatMap((id) => {
    const field = grouping.fields.find((candidate) => candidate.id === id);
    return field ? [field] : [];
  });
};

const canReorderRows = <TData extends RowData>(
  store: DataTableStore<TData>,
) => {
  const pagination = store.config.features.pagination;
  return (
    !!store.config.features.reordering &&
    !getActiveGrouping(store).length &&
    !store.state.globalFilter &&
    !store.state.filters?.length &&
    !store.state.sort?.length &&
    !(pagination && pagination.mode === "server")
  );
};

const canMoveRowsToGroups = <TData extends RowData>(
  store: DataTableStore<TData>,
) => getActiveGrouping(store).some((field) => !!field.onMoveToGroup);

const canDragRows = <TData extends RowData>(store: DataTableStore<TData>) =>
  getActiveGrouping(store).length
    ? canMoveRowsToGroups(store)
    : canReorderRows(store);

const hasRowActionMenu = <TData extends RowData>(
  store: DataTableStore<TData>,
) => !!store.config.features.rowActions || canReorderRows(store);

const getSelectedRows = <TData extends RowData>(
  store: DataTableStore<TData>,
  model: DataTableModel<TData>,
) =>
  model.rows
    .filter((row) => store.state.rowSelection[row.id])
    .map((row) => row.data);

const renderCell = <TData extends RowData>(
  row: DataTableModelRow<TData>,
  column: DataTableColumn<TData>,
  locale = "en",
  labels: DataTableMessages = dataTableMessages(locale),
) => {
  const value = row.values.get(column.id);
  const params = {
    data: row.data,
    value,
    rowId: row.id,
    rowIndex: row.index,
    colDef: column.colDef,
  };
  const CellRenderer = column.colDef.cellRenderer;
  if (CellRenderer) return <CellRenderer {...params} />;
  const colDef = column.colDef;
  if (colDef.type === "reference") {
    if (colDef.valueFormatter) return colDef.valueFormatter(params);
    return (
      <DataTableReferenceCell
        item={colDef.typeOptions.getItem(row.data)}
        emptyLabel={colDef.typeOptions.emptyLabel}
        {...(colDef.typeOptions.imageVariant
          ? { imageVariant: colDef.typeOptions.imageVariant }
          : {})}
      />
    );
  }
  if (colDef.type === "number") {
    if (colDef.valueFormatter) return colDef.valueFormatter(params);
    const number = Option.getOrUndefined(decodeNumberValue(value));
    return (
      <span className="block text-left tabular-nums">
        {number === undefined
          ? (colDef.typeOptions?.emptyLabel ?? "—")
          : formatNumberValue(number, colDef.typeOptions, locale)}
      </span>
    );
  }
  if (colDef.type === "boolean") {
    if (colDef.valueFormatter) return colDef.valueFormatter(params);
    const boolean = Option.getOrUndefined(decodeBooleanValue(value));
    if (boolean === undefined) return colDef.typeOptions?.emptyLabel ?? "—";
    const options = colDef.typeOptions;
    return (
      <label
        data-slot="data-table-boolean-cell"
        className={cn(
          "focus-within:border-ring focus-within:ring-ring/50 flex min-h-16 w-full items-center justify-start border border-transparent px-2 outline-none focus-within:ring-3 focus-within:ring-inset in-[[data-slot=table-cell]]:absolute in-[[data-slot=table-cell]]:inset-0 in-[[data-slot=table-cell]]:min-h-0",
          options?.onChange &&
            !options.disabled?.(row.data) &&
            "hover:bg-muted/50 cursor-pointer",
        )}
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <Checkbox
          aria-label={options?.getAriaLabel?.(row.data) ?? columnLabel(column)}
          className="focus-visible:ring-0 focus-visible:outline-none"
          checked={boolean}
          readOnly={!options?.onChange}
          disabled={options?.disabled?.(row.data)}
          onCheckedChange={(checked) =>
            options?.onChange?.({ value: checked, row: row.data })
          }
        />
      </label>
    );
  }
  if (colDef.type === "date" || colDef.type === "dateTime") {
    if (colDef.valueFormatter) return colDef.valueFormatter(params);
    const date = resolveDate(value, colDef.type);
    return date ? (
      <time dateTime={dateIsoValue(date)}>
        {formatDateValue(date, colDef, locale)}
      </time>
    ) : (
      (colDef.typeOptions?.emptyLabel ?? "—")
    );
  }
  if (colDef.type === "list") {
    const config = colDef.typeOptions;
    const itemActions = config.itemActions?.map((action) => ({
      ...action,
      onClick: (item: DataTableListItem) =>
        action.onClick({ item, row: row.data }),
      visible: (item: DataTableListItem) =>
        action.visible?.({ item, row: row.data }) ?? true,
      disabled: (item: DataTableListItem) =>
        action.disabled?.({ item, row: row.data }) ?? false,
    }));
    if (config.getOptions) {
      return (
        <DataTableListCell
          {...config}
          itemActions={itemActions}
          onItemClick={
            config.onItemClick
              ? (item) => config.onItemClick?.({ item, row: row.data })
              : undefined
          }
          items={config.getItems(row.data)}
          locale={locale}
          messages={{ [locale]: labels }}
          options={config.getOptions(row.data)}
          totalCount={config.getTotalCount?.(row.data)}
          onAdd={
            config.onAdd
              ? (value: string) => config.onAdd?.({ value, row: row.data })
              : undefined
          }
          onRemove={
            config.onRemove
              ? (value: string) => config.onRemove?.({ value, row: row.data })
              : undefined
          }
        />
      );
    }
    return (
      <DataTableListCell
        {...config}
        itemActions={itemActions}
        onItemClick={
          config.onItemClick
            ? (item) => config.onItemClick?.({ item, row: row.data })
            : undefined
        }
        items={config.getItems(row.data)}
        locale={locale}
        messages={{ [locale]: labels }}
        totalCount={config.getTotalCount?.(row.data)}
      />
    );
  }
  return (
    column.colDef.valueFormatter?.(params) ??
    (value === null || value === undefined ? null : dataTableValueText(value))
  );
};

const nodeText = (node: ReactNode): string => {
  if (Schema.is(Schema.String)(node) || Schema.is(Schema.Finite)(node))
    return String(node);
  if (!isValidElement<{ children?: ReactNode; title?: ReactNode }>(node))
    return "";
  if (Schema.is(Schema.String)(node.props.title)) return node.props.title;
  return nodeText(node.props.children);
};

const columnLabel = <TData extends RowData>(column: DataTableColumn<TData>) =>
  nodeText(column.colDef.headerName) || column.id;

export type CsvValue = string | number | boolean | null | undefined;

const withExtension = (fileName: string, extension: string) =>
  fileName.includes(".")
    ? fileName.replace(/\.[^/.]+$/, `.${extension}`)
    : `${fileName}.${extension}`;

export const downloadCsv = (
  headers: CsvValue[],
  data: CsvValue[][],
  fileName = "data.csv",
) => {
  const content = Effect.runSync(
    Stream.fromIterable([headers, ...data]).pipe(
      Stream.map((row) =>
        row.map((value) => (value == null ? "" : String(value))),
      ),
      Stream.pipeThroughChannel(Csv.encodeString({ newline: "\n" })),
      Stream.runCollect,
      Effect.map((parts) => parts.join("").slice(0, -1)),
    ),
  );
  downloadBlob(
    content,
    "text/csv;charset=utf-8",
    withExtension(fileName, "csv"),
  );
};

export const downloadJson = <TData,>(data: TData, fileName = "data.json") =>
  downloadBlob(
    JSON.stringify(data, null, 2),
    "application/json;charset=utf-8",
    withExtension(fileName, "json"),
  );

const downloadBlob = (content: string, type: string, fileName: string) => {
  const url = window.URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  requestAnimationFrame(() => window.URL.revokeObjectURL(url));
};

export const DataTableRowActions = <TData,>({
  actions,
  row,
  title,
}: {
  actions: readonly DataTableRowAction<TData>[];
  row: TData;
  title?: string;
}) => {
  const visible = actions.filter(
    (action) => !action.visible || action.visible(row),
  );
  if (!visible.length) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        onClick={(event) => event.stopPropagation()}
        render={
          <Button
            className="size-8 focus-visible:ring-inset [&_svg:not([class*='size-'])]:size-4"
            size="icon"
            variant="ghost"
          >
            <span className="sr-only">{title}</span>
            <MoreHorizontal />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-max">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{title}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {visible.map((action) => (
            <DropdownMenuItem
              key={action.id ?? action.name}
              onClick={(event) => {
                event.stopPropagation();
                action.onClick(row);
              }}
              variant={action.variant ?? "default"}
            >
              {action.icon}
              {action.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const DataTableRowActionMenu = <TData extends RowData>({
  tableAtom,
  row,
}: {
  tableAtom: TableAtom<TData>;
  row: DataTableModelRow<TData>;
}) => {
  const [store] = useTableAtom(tableAtom);
  const rowId = row.id;
  const rowActions = store.config.features.rowActions || undefined;
  const reordering = store.config.features.reordering;
  const reorderActions: DataTableRowAction<TData>[] = [];
  if (reordering && canReorderRows(store)) {
    const model = deriveModel(store);
    const visibleRows = model.pageRows;
    const rowIndex = visibleRows.findIndex(
      (candidate) => candidate.id === rowId,
    );
    const move = (targetIndex: number) =>
      reordering.onReorder(
        reorderDataTableRows(model.rows, rowId, visibleRows[targetIndex]!.id),
      );
    if (rowIndex > 0) {
      reorderActions.push({
        id: "data-table-move-up",
        name: store.config.labels.moveUp,
        icon: <ArrowUp />,
        onClick: () => move(rowIndex - 1),
      });
    }
    if (rowIndex !== -1 && rowIndex < visibleRows.length - 1) {
      reorderActions.push({
        id: "data-table-move-down",
        name: store.config.labels.moveDown,
        icon: <ArrowDown />,
        onClick: () => move(rowIndex + 1),
      });
    }
  }

  return (
    <DataTableRowActions
      actions={[...reorderActions, ...(rowActions ? rowActions.items : [])]}
      row={row.data}
      title={rowActions?.label ?? store.config.labels.actions}
    />
  );
};

const DataTableToolbar = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const exportPending = useRef(false);
  const [exporting, setExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const { features, labels } = store.config;
  const model = deriveModel(store);
  const selectedRows = getSelectedRows(store, model);
  const grouping = features.grouping;
  const toolbar = features.toolbar;
  const bulkActions = features.selection && features.selection.bulkActions;
  const hasToolbar =
    !!toolbar ||
    features.search !== false ||
    features.filtering !== false ||
    features.sorting !== false ||
    features.columnVisibility !== false ||
    !!features.export ||
    !!features.gallery ||
    !!grouping ||
    !!features.refresh ||
    (!!bulkActions && selectedRows.length > 0);
  if (!hasToolbar) return null;

  const update = (next: (state: DataTableState) => DataTableState) =>
    changeState(setStore, next);
  const visibleBulkActions = bulkActions
    ? bulkActions.items.filter(
        (action) => !action.visible || action.visible(selectedRows),
      )
    : [];
  const exportRows =
    features.export && features.export.scope === "currentPage"
      ? model.pageRows
      : model.sortedRows;
  const exportColumns = getDataTableExportColumns(model.visibleColumns);
  const exportFeature = features.export;
  const exportActions = exportFeature ? (exportFeature.actions ?? []) : [];
  const builtInExport = exportFeature && exportFeature.builtIn !== false;
  const canExport =
    (builtInExport && exportRows.length > 0) ||
    exportActions.some((action) => !action.disabled);

  const runExport = async (action: DataTableExportAction) => {
    if (exportPending.current || action.disabled) return;
    exportPending.current = true;
    setExporting(true);
    setExportFailed(false);
    try {
      await action.onExport();
    } catch (error) {
      setExportFailed(true);
      if (exportFeature) exportFeature.onError?.(error, action);
    } finally {
      exportPending.current = false;
      setExporting(false);
    }
  };

  return (
    <div
      className={cn(
        "grid min-w-0 shrink-0 items-center gap-2 pb-4",
        features.search !== false &&
          "md:grid-cols-[minmax(12rem,1fr)_minmax(0,auto)]",
      )}
    >
      {features.search !== false ? (
        <div className="relative min-w-0">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            className="px-9"
            onChange={(event) =>
              update((state) => ({
                ...state,
                globalFilter: event.target.value,
                page: 0,
              }))
            }
            placeholder={labels.filter}
            value={store.state.globalFilter ?? ""}
          />
          {store.state.globalFilter ? (
            <Button
              aria-label={labels.filter}
              className="absolute top-1/2 right-1 size-7 -translate-y-1/2 active:not-aria-[haspopup]:-translate-y-1/2"
              onClick={() =>
                update((state) => ({
                  ...state,
                  globalFilter: undefined,
                  page: 0,
                }))
              }
              size="icon"
              variant="ghost"
            >
              <X />
            </Button>
          ) : null}
        </div>
      ) : null}
      <div className="-m-1 flex min-w-0 overflow-x-auto p-1">
        <Menubar
          modal={false}
          className="border-input h-auto w-max min-w-full justify-start bg-transparent [&_[data-slot=menubar-trigger]]:gap-2 [&_[data-slot=menubar-trigger]_svg]:size-4"
        >
          {visibleBulkActions.length ? (
            <MenubarMenu>
              <MenubarTrigger className="bg-primary text-primary-foreground hover:bg-primary/90 aria-expanded:bg-primary/90">
                {labels.selected}
                <Badge variant="secondary">{selectedRows.length}</Badge>
                <ChevronDown />
              </MenubarTrigger>
              <MenubarContent align="end" className="w-max">
                <MenubarGroup>
                  <MenubarLabel>
                    {bulkActions && bulkActions.label
                      ? bulkActions.label
                      : labels.actions}
                  </MenubarLabel>
                  <MenubarSeparator />
                  {visibleBulkActions.map((action) => (
                    <MenubarItem
                      key={action.id ?? action.name}
                      onClick={() => action.onClick(selectedRows)}
                      variant={action.variant ?? "default"}
                    >
                      {action.icon}
                      {action.name}
                    </MenubarItem>
                  ))}
                </MenubarGroup>
              </MenubarContent>
            </MenubarMenu>
          ) : null}
          {toolbar && toolbar.items}
          {features.filtering !== false ? (
            <FilterMenu tableAtom={tableAtom} />
          ) : null}
          {grouping ? (
            <MenubarMenu>
              <MenubarTrigger aria-label={labels.groupBy}>
                <Rows3 />
                <span className="hidden sm:inline">{labels.groupBy}</span>
              </MenubarTrigger>
              <MenubarContent align="end">
                <MenubarGroup>
                  <MenubarLabel>{labels.groupBy}</MenubarLabel>
                  <MenubarSeparator />
                  {grouping.fields.map((field) => (
                    <MenubarCheckboxItem
                      checked={store.state.grouping.includes(field.id)}
                      key={field.id}
                      onCheckedChange={(checked) =>
                        update((state) => ({
                          ...state,
                          grouping: checked
                            ? [...state.grouping, field.id]
                            : state.grouping.filter((id) => id !== field.id),
                        }))
                      }
                    >
                      {field.label}
                    </MenubarCheckboxItem>
                  ))}
                </MenubarGroup>
              </MenubarContent>
            </MenubarMenu>
          ) : null}
          {features.sorting !== false ? (
            <SortMenu tableAtom={tableAtom} />
          ) : null}
          {features.gallery ? <ViewMenu tableAtom={tableAtom} /> : null}
          {features.columnVisibility !== false ? (
            <ColumnMenu tableAtom={tableAtom} />
          ) : null}
          {features.refresh ? (
            <MenubarMenu>
              <MenubarTrigger
                aria-label={labels.refresh}
                onClick={features.refresh}
              >
                <RefreshCw />
                <span className="hidden sm:inline">{labels.refresh}</span>
              </MenubarTrigger>
            </MenubarMenu>
          ) : null}
          {features.export ? (
            <MenubarMenu>
              <MenubarTrigger
                aria-label={labels.export}
                aria-busy={exporting}
                disabled={exporting || !canExport}
              >
                {exporting ? (
                  <RefreshCw className="animate-spin" />
                ) : (
                  <Download />
                )}
                <span className="hidden sm:inline">
                  {exporting ? labels.loading : labels.export}
                </span>
              </MenubarTrigger>
              <MenubarContent align="end">
                <MenubarGroup>
                  <MenubarLabel>{labels.export}</MenubarLabel>
                  <MenubarSeparator />
                  {builtInExport ? (
                    <>
                      <MenubarItem
                        disabled={exporting || !exportRows.length}
                        onClick={() =>
                          downloadCsv(
                            exportColumns.map(columnLabel),
                            exportRows.map((row) =>
                              exportColumns.map((column) =>
                                dataTableValueText(
                                  getDataTableExportValue(
                                    row,
                                    column,
                                    store.config.locale,
                                  ) ?? "",
                                ),
                              ),
                            ),
                            features.export
                              ? features.export.baseName
                              : "table",
                          )
                        }
                      >
                        <FileText />
                        {labels.exportCsv}
                      </MenubarItem>
                      <MenubarItem
                        disabled={exporting || !exportRows.length}
                        onClick={() =>
                          downloadJson(
                            exportRows.map((row) =>
                              Object.fromEntries(
                                exportColumns.map((column) => [
                                  column.id,
                                  getDataTableExportValue(
                                    row,
                                    column,
                                    store.config.locale,
                                  ),
                                ]),
                              ),
                            ),
                            features.export
                              ? features.export.baseName
                              : "table",
                          )
                        }
                      >
                        <FileJson />
                        {labels.exportJson}
                      </MenubarItem>
                    </>
                  ) : null}
                  {builtInExport && exportActions.length ? (
                    <MenubarSeparator />
                  ) : null}
                  {exportActions.map((action) => (
                    <MenubarItem
                      key={action.id}
                      disabled={exporting || action.disabled}
                      onClick={() => void runExport(action)}
                    >
                      {action.icon}
                      {action.label}
                    </MenubarItem>
                  ))}
                </MenubarGroup>
              </MenubarContent>
            </MenubarMenu>
          ) : null}
        </Menubar>
      </div>
      {exportFeature && exportFailed ? (
        <p role="alert" className="text-destructive col-span-full text-sm">
          {labels.exportFailed ??
            dataTableMessages(store.config.locale).exportFailed}
        </p>
      ) : null}
    </div>
  );
};

type DataTableFilterDraft = {
  id: string;
  kind: ColumnFilter["kind"];
  operator?: typeof TextFilterOperator.Type;
  value?: string | boolean;
  min?: number;
  max?: number;
  from?: string;
  to?: string;
  values?: readonly string[];
};

const withColumnFilter = (
  state: DataTableState,
  id: string,
  filter: ColumnFilter | undefined,
): DataTableState => {
  const filters = (state.filters ?? []).filter((current) => current.id !== id);
  if (filter) filters.push(filter);
  return { ...state, page: 0, filters: filters.length ? filters : undefined };
};

const FilterEditor = <TData extends RowData>({
  column,
  rows,
  current,
  labels,
  onChange,
}: {
  column: DataTableColumn<TData>;
  rows: readonly DataTableModelRow<TData>[];
  current: ColumnFilter | undefined;
  labels: DataTableMessages;
  onChange: (filter: ColumnFilter | undefined) => void;
}) => {
  const inputId = useId();
  const kind = getDataTableFilterKind(column);
  const [primary, setPrimary] = useState(
    current?.kind === "text"
      ? current.value
      : current?.kind === "number"
        ? String(current.min ?? "")
        : current?.kind === "date"
          ? (current.from ?? "")
          : "",
  );
  const [secondary, setSecondary] = useState(
    current?.kind === "number"
      ? String(current.max ?? "")
      : current?.kind === "date"
        ? (current.to ?? "")
        : "",
  );
  const [operator, setOperator] = useState<typeof TextFilterOperator.Type>(
    current?.kind === "text" ? current.operator : "contains",
  );
  const operatorOptions = [
    { value: "contains", label: labels.filterContains },
    { value: "equals", label: labels.filterEquals },
    { value: "startsWith", label: labels.filterStartsWith },
    { value: "endsWith", label: labels.filterEndsWith },
  ];
  const [invalid, setInvalid] = useState(false);
  const [optionSearch, setOptionSearch] = useState("");
  const apply = (candidate: DataTableFilterDraft) => {
    const decoded = Schema.decodeUnknownOption(ColumnFilter)(candidate);
    if (Option.isNone(decoded)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    onChange(decoded.value);
  };
  if (kind === "boolean") {
    return (
      <MenubarGroup>
        <MenubarRadioGroup
          value={current?.kind === "boolean" ? String(current.value) : ""}
          onValueChange={(value) =>
            apply({ id: column.id, kind, value: value === "true" })
          }
        >
          <MenubarRadioItem value="true" closeOnClick={false}>
            {column.colDef.type === "boolean"
              ? (column.colDef.typeOptions?.trueLabel ?? labels.filterTrue)
              : labels.filterTrue}
          </MenubarRadioItem>
          <MenubarRadioItem value="false" closeOnClick={false}>
            {column.colDef.type === "boolean"
              ? (column.colDef.typeOptions?.falseLabel ?? labels.filterFalse)
              : labels.filterFalse}
          </MenubarRadioItem>
        </MenubarRadioGroup>
        <MenubarSeparator />
        <MenubarItem closeOnClick={false} onClick={() => onChange(undefined)}>
          {labels.filterClear}
        </MenubarItem>
      </MenubarGroup>
    );
  }
  if (kind === "values") {
    const selected: readonly string[] =
      current?.kind === "values" ? current.values : [];
    const options = getDataTableFilterOptions(rows, column);
    const filteredOptions = options.filter((option) =>
      option.label
        .toLocaleLowerCase()
        .includes(optionSearch.trim().toLocaleLowerCase()),
    );
    return (
      <MenubarGroup>
        {options.length > 8 ? (
          <div className="p-1">
            <Input
              aria-label={labels.filter}
              placeholder={labels.filter}
              value={optionSearch}
              onChange={(event) => setOptionSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Escape") event.stopPropagation();
              }}
            />
          </div>
        ) : null}
        {filteredOptions.map((option) => (
          <MenubarCheckboxItem
            key={option.value}
            checked={selected.includes(option.value)}
            closeOnClick={false}
            onCheckedChange={(checked) => {
              const values = checked
                ? [...selected, option.value]
                : selected.filter((value) => value !== option.value);
              if (values.length) apply({ id: column.id, kind, values });
              else onChange(undefined);
            }}
          >
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            {option.count !== undefined ? (
              <Badge variant="secondary" className="ml-auto shrink-0">
                {option.count}
              </Badge>
            ) : null}
          </MenubarCheckboxItem>
        ))}
        {!filteredOptions.length ? (
          <div className="text-muted-foreground px-2 py-1.5 text-sm">
            {labels.empty}
          </div>
        ) : null}
        <MenubarSeparator />
        <MenubarItem closeOnClick={false} onClick={() => onChange(undefined)}>
          {labels.filterClear}
        </MenubarItem>
      </MenubarGroup>
    );
  }
  return (
    <form
      className="flex flex-col gap-3 p-2"
      onKeyDown={(event) => {
        if (event.key !== "Escape") event.stopPropagation();
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (kind === "text")
          apply({ id: column.id, kind, operator, value: primary.trim() });
        else if (kind === "date") {
          const draft: DataTableFilterDraft = { id: column.id, kind };
          if (primary) draft.from = primary;
          if (secondary) draft.to = secondary;
          apply(draft);
        } else {
          const min = primary
            ? Schema.decodeOption(Schema.FiniteFromString)(primary)
            : Option.some(undefined);
          const max = secondary
            ? Schema.decodeOption(Schema.FiniteFromString)(secondary)
            : Option.some(undefined);
          if (Option.isNone(min) || Option.isNone(max)) {
            setInvalid(true);
            return;
          }
          const draft: DataTableFilterDraft = { id: column.id, kind };
          if (min.value !== undefined) draft.min = min.value;
          if (max.value !== undefined) draft.max = max.value;
          apply(draft);
        }
      }}
    >
      <FieldGroup>
        {kind === "text" ? (
          <Field>
            <FieldLabel htmlFor={`${inputId}-operator`}>
              {labels.filterOperator}
            </FieldLabel>
            <Select
              items={operatorOptions}
              value={operator}
              onValueChange={(value) => {
                const decoded =
                  Schema.decodeUnknownOption(TextFilterOperator)(value);
                if (Option.isSome(decoded)) setOperator(decoded.value);
              }}
            >
              <SelectTrigger id={`${inputId}-operator`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {operatorOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        ) : null}
        <Field data-invalid={invalid || undefined}>
          <FieldLabel htmlFor={`${inputId}-primary`}>
            {kind === "text"
              ? labels.filterValue
              : kind === "date"
                ? labels.filterFrom
                : labels.filterMin}
          </FieldLabel>
          <Input
            id={`${inputId}-primary`}
            type={
              kind === "text" ? "text" : kind === "date" ? "date" : "number"
            }
            step={kind === "number" ? "any" : undefined}
            value={primary}
            aria-invalid={invalid || undefined}
            onChange={(event) => {
              setPrimary(event.target.value);
              setInvalid(false);
            }}
          />
        </Field>
        {kind !== "text" ? (
          <Field data-invalid={invalid || undefined}>
            <FieldLabel htmlFor={`${inputId}-secondary`}>
              {kind === "date" ? labels.filterTo : labels.filterMax}
            </FieldLabel>
            <Input
              id={`${inputId}-secondary`}
              type={kind === "date" ? "date" : "number"}
              step={kind === "number" ? "any" : undefined}
              value={secondary}
              aria-invalid={invalid || undefined}
              onChange={(event) => {
                setSecondary(event.target.value);
                setInvalid(false);
              }}
            />
          </Field>
        ) : null}
      </FieldGroup>
      {invalid ? (
        <p role="alert" className="text-destructive text-sm">
          {labels.filterInvalid}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          {labels.filterApply}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            setPrimary("");
            setSecondary("");
            setInvalid(false);
            onChange(undefined);
          }}
        >
          {labels.filterClear}
        </Button>
      </div>
    </form>
  );
};

const FilterMenu = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const model = deriveModel(store);
  const columns = model.columns.flatMap((parent) =>
    getDataTableFilterColumns([parent]).map((column) => ({
      column,
      label:
        column.id === parent.id
          ? columnLabel(column)
          : `${columnLabel(parent)} / ${columnLabel(column)}`,
    })),
  );
  if (!columns.length) return null;
  const filters = store.state.filters ?? [];
  const update = (id: string, filter: ColumnFilter | undefined) =>
    changeState(setStore, (state) => withColumnFilter(state, id, filter));
  return (
    <MenubarMenu>
      <MenubarTrigger aria-label={store.config.labels.filters}>
        <ListFilter />
        <span className="hidden sm:inline">{store.config.labels.filters}</span>
        {filters.length ? (
          <Badge variant="secondary">{filters.length}</Badge>
        ) : null}
      </MenubarTrigger>
      <MenubarContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        <MenubarGroup>
          <MenubarLabel>{store.config.labels.filters}</MenubarLabel>
          <MenubarSeparator />
          {columns.map(({ column, label }) => (
            <MenubarSub key={column.id}>
              <MenubarSubTrigger>
                <span className="min-w-0 flex-1 truncate">{label}</span>
                {filters.some((filter) => filter.id === column.id) ? (
                  <Check />
                ) : null}
              </MenubarSubTrigger>
              <MenubarSubContent className="w-80 max-w-[calc(100vw-2rem)]">
                <FilterEditor
                  column={column}
                  rows={model.rows}
                  current={filters.find((filter) => filter.id === column.id)}
                  labels={store.config.labels}
                  onChange={(filter) => update(column.id, filter)}
                />
              </MenubarSubContent>
            </MenubarSub>
          ))}
          {filters.length ? (
            <>
              <MenubarSeparator />
              <MenubarItem
                onClick={() =>
                  changeState(setStore, (state) => ({
                    ...state,
                    page: 0,
                    filters: undefined,
                  }))
                }
              >
                <X />
                {store.config.labels.filtersClear}
              </MenubarItem>
            </>
          ) : null}
        </MenubarGroup>
      </MenubarContent>
    </MenubarMenu>
  );
};

const SortMenu = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const columns = deriveModel(store).columns.flatMap((column) =>
    getDataTableSortColumns([column]).map((field) =>
      field.id === column.id
        ? field
        : {
            ...field,
            colDef: {
              ...field.colDef,
              headerName: `${columnLabel(column)} / ${columnLabel(field)}`,
            },
          },
    ),
  );
  if (!columns.length) return null;
  const current = store.state.sort?.[0];
  const sort = (id: string, direction: SortDirection) =>
    changeState(setStore, (state) => ({
      ...state,
      sort: [{ id, direction }],
      page: 0,
    }));
  return (
    <MenubarMenu>
      <MenubarTrigger aria-label={store.config.labels.sortBy}>
        {current ? (
          current.direction === "desc" ? (
            <ArrowDown />
          ) : (
            <ArrowUp />
          )
        ) : (
          <ChevronsUpDown />
        )}
        <span className="hidden sm:inline">{store.config.labels.sortBy}</span>
      </MenubarTrigger>
      <MenubarContent align="end" className="w-52">
        <MenubarGroup>
          <MenubarLabel>{store.config.labels.sortBy}</MenubarLabel>
          <MenubarSeparator />
          {columns.map((column) => {
            const sortState = store.state.sort?.find(
              ({ id }) => id === column.id,
            );
            return (
              <MenubarSub key={column.id}>
                <MenubarSubTrigger>
                  {sortState ? (
                    sortState.direction === "desc" ? (
                      <ArrowDown />
                    ) : (
                      <ArrowUp />
                    )
                  ) : null}
                  {columnLabel(column)}
                </MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onClick={() => sort(column.id, "asc")}>
                    <ArrowUp /> {store.config.labels.sortAsc}
                  </MenubarItem>
                  <MenubarItem onClick={() => sort(column.id, "desc")}>
                    <ArrowDown /> {store.config.labels.sortDesc}
                  </MenubarItem>
                  {sortState ? (
                    <>
                      <MenubarSeparator />
                      <MenubarItem
                        onClick={() =>
                          changeState(setStore, (state) => ({
                            ...state,
                            sort: state.sort?.filter(
                              ({ id }) => id !== column.id,
                            ),
                          }))
                        }
                      >
                        <X /> {store.config.labels.sortClear}
                      </MenubarItem>
                    </>
                  ) : null}
                </MenubarSubContent>
              </MenubarSub>
            );
          })}
        </MenubarGroup>
      </MenubarContent>
    </MenubarMenu>
  );
};

const ViewMenu = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  return (
    <MenubarMenu>
      <MenubarTrigger aria-label={store.config.labels.view}>
        {store.state.view === "gallery" ? <LayoutGrid /> : <Rows3 />}
        <span className="hidden sm:inline">{store.config.labels.view}</span>
      </MenubarTrigger>
      <MenubarContent align="end">
        <MenubarGroup>
          <MenubarLabel>{store.config.labels.view}</MenubarLabel>
          <MenubarSeparator />
          <MenubarRadioGroup
            onValueChange={(input) => {
              const view = Schema.decodeUnknownOption(
                DataTablePersistedUiStateSchema.fields.view,
              )(input);
              if (Option.isSome(view)) {
                changeState(setStore, (state) => ({
                  ...state,
                  view: view.value,
                }));
              }
            }}
            value={store.state.view}
          >
            <MenubarRadioItem value="table">
              <Rows3 /> {store.config.labels.tableView}
            </MenubarRadioItem>
            <MenubarRadioItem value="gallery">
              <LayoutGrid /> {store.config.labels.galleryView}
            </MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarGroup>
      </MenubarContent>
    </MenubarMenu>
  );
};

const ColumnMenu = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const columns = deriveModel(store).columns.filter(
    ({ colDef }) => colDef.hideable !== false,
  );
  if (!columns.length) return null;
  return (
    <MenubarMenu>
      <MenubarTrigger aria-label={store.config.labels.columns}>
        <Settings2 />
        <span className="hidden sm:inline">{store.config.labels.columns}</span>
      </MenubarTrigger>
      <MenubarContent align="end">
        <MenubarGroup>
          <MenubarLabel>{store.config.labels.columns}</MenubarLabel>
          <MenubarSeparator />
          {columns.map((column) => (
            <MenubarCheckboxItem
              checked={store.state.columnVisibility[column.id] !== false}
              key={column.id}
              onCheckedChange={(visible) =>
                changeState(setStore, (state) => ({
                  ...state,
                  columnVisibility: {
                    ...state.columnVisibility,
                    [column.id]: visible,
                  },
                }))
              }
            >
              {columnLabel(column)}
            </MenubarCheckboxItem>
          ))}
        </MenubarGroup>
      </MenubarContent>
    </MenubarMenu>
  );
};

const ResizeHandle = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const columnId = useRequiredId(ColumnIdContext);
  const resizeRef = useRef<{
    pointerId: number;
    startX: number;
    startWidth: number;
  } | null>(null);
  const column = deriveModel(store).columns.find(({ id }) => id === columnId);
  if (!column || column.colDef.resizable === false) return null;
  const resize = (width: number) =>
    changeState(setStore, (state) => ({
      ...state,
      columnSizing: {
        ...state.columnSizing,
        [column.id]: clampWidth(column.colDef, width),
      },
    }));
  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startWidth: column.width,
    };
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = resizeRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    resize(drag.startWidth + event.clientX - drag.startX);
  };
  const reset = () => {
    resizeRef.current = null;
  };
  return (
    <button
      aria-label={store.config.labels.resizeColumn(columnLabel(column))}
      aria-orientation="vertical"
      aria-valuemax={column.colDef.maxWidth ?? DEFAULT_MAX_WIDTH}
      aria-valuemin={column.colDef.minWidth ?? DEFAULT_MIN_WIDTH}
      aria-valuenow={column.width}
      className="after:bg-border hover:after:bg-primary/60 focus-visible:after:bg-ring absolute inset-y-0 right-0 z-10 w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-3 after:right-0 after:w-px hover:after:w-0.5 focus-visible:after:w-0.5"
      onDoubleClick={() => resize(column.colDef.width ?? DEFAULT_WIDTH)}
      onKeyDown={(event) => {
        const delta =
          event.key === "ArrowLeft" ? -8 : event.key === "ArrowRight" ? 8 : 0;
        if (delta) {
          event.preventDefault();
          resize(column.width + delta);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={reset}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      role="separator"
      type="button"
    />
  );
};

const DragHandle = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const rowId = useRequiredId(RowIdContext);
  const dragRef = useRef<PointerDragState | null>(null);
  const [overlay, setOverlay] = useState<{
    label: string;
    x: number;
    y: number;
  } | null>(null);
  const reset = (element: HTMLElement) => {
    clearDragPresentation(element.closest<HTMLElement>("[data-table-root]"));
    dragRef.current = null;
    setOverlay(null);
  };
  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const row = deriveModel(store).rows.find(
      (candidate) => candidate.id === rowId,
    );
    const grouping = store.config.features.grouping;
    const reordering = store.config.features.reordering;
    dragRef.current = {
      pointerId: event.pointerId,
      rowId,
      label:
        (row && grouping && grouping.getRowLabel?.(row.data)) ||
        (row && reordering && reordering.getRowLabel?.(row.data)) ||
        rowId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
    };
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const root = event.currentTarget.closest<HTMLElement>("[data-table-root]");
    const active =
      drag.active ||
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) >= 8;
    drag.active = active;
    clearDragPresentation(root);
    if (!active) return;

    const elements = document.elementsFromPoint(event.clientX, event.clientY);
    const rowTarget = findTableDragTarget(elements, "[data-table-row]", root);
    const groupTarget = findTableDragTarget(
      elements,
      "[data-table-group]",
      root,
    );
    event.currentTarget
      .closest<HTMLElement>("[data-table-row]")
      ?.setAttribute("data-drag-source", "true");
    if (canMoveRowsToGroups(store)) {
      groupTarget?.setAttribute("data-drop-target", "true");
    } else if (rowTarget?.dataset.tableRow !== drag.rowId) {
      const rows = deriveModel(store).pageRows;
      const sourceIndex = rows.findIndex((row) => row.id === drag.rowId);
      const targetIndex = rows.findIndex(
        (row) => row.id === rowTarget?.dataset.tableRow,
      );
      if (sourceIndex !== -1 && targetIndex !== -1) {
        rowTarget?.setAttribute(
          "data-drop-position",
          sourceIndex < targetIndex ? "after" : "before",
        );
      }
    }
    setOverlay({ label: drag.label, x: event.clientX, y: event.clientY });
  };
  const finish = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const root = event.currentTarget.closest<HTMLElement>("[data-table-root]");
    const elements = document.elementsFromPoint(event.clientX, event.clientY);
    const rowTarget = findTableDragTarget(elements, "[data-table-row]", root);
    const groupTarget = findTableDragTarget(
      elements,
      "[data-table-group]",
      root,
    );
    setStore((current) => {
      const targetRowId = rowTarget?.dataset.tableRow;
      const targetGroupKey = groupTarget?.dataset.tableGroup;
      const model = deriveModel(current);
      const source = model.sortedRows.find((row) => row.id === drag.rowId);
      const grouping = current.config.features.grouping;
      const reordering = current.config.features.reordering;
      if (drag.active && source && targetGroupKey && grouping) {
        const target = parseGroupDropKey(targetGroupKey);
        const field = grouping.fields.find(({ id }) => id === target?.fieldId);
        if (
          target &&
          field?.onMoveToGroup &&
          field.getGroupId(source.data) !== target.groupId
        ) {
          field.onMoveToGroup(source.data, target.groupId);
        }
      } else if (
        drag.active &&
        source &&
        targetRowId &&
        reordering &&
        canReorderRows(current) &&
        source.id !== targetRowId
      ) {
        reordering.onReorder(
          reorderDataTableRows(model.rows, source.id, targetRowId),
        );
      }
      return current;
    });
    reset(event.currentTarget);
  };
  const cancel = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      reset(event.currentTarget);
    }
  };
  const reorderWithKeyboard = (direction: -1 | 1) => {
    const reordering = store.config.features.reordering;
    if (!reordering || !canReorderRows(store)) return;
    const model = deriveModel(store);
    const visibleRows = model.pageRows;
    const sourceIndex = visibleRows.findIndex((row) => row.id === rowId);
    const target = visibleRows[sourceIndex + direction];
    if (sourceIndex !== -1 && target) {
      reordering.onReorder(reorderDataTableRows(model.rows, rowId, target.id));
    }
  };
  return (
    <>
      <Button
        aria-label={
          store.config.features.reordering &&
          store.config.features.reordering.handleLabel
            ? store.config.features.reordering.handleLabel
            : store.config.labels.reorder
        }
        className="size-8 cursor-grab touch-none active:cursor-grabbing"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            event.stopPropagation();
            reorderWithKeyboard(event.key === "ArrowUp" ? -1 : 1);
          }
        }}
        onPointerCancel={cancel}
        onPointerDown={onPointerDown}
        onLostPointerCapture={cancel}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        size="icon"
        variant="ghost"
      >
        <GripVertical />
      </Button>
      {overlay
        ? createPortal(
            <div
              aria-hidden="true"
              className="bg-background pointer-events-none fixed z-[100] rounded-md border px-3 py-2 text-sm shadow-lg"
              style={{ left: overlay.x + 12, top: overlay.y + 12 }}
            >
              {overlay.label}
            </div>,
            document.body,
          )
        : null}
    </>
  );
};

const toggleRow = <TData extends RowData>(
  store: DataTableStore<TData>,
  setStore: (
    update: (store: DataTableStore<TData>) => DataTableStore<TData>,
  ) => void,
  rowId: string,
  selected: boolean,
) =>
  changeState(setStore, (state) => {
    const rowSelection = { ...state.rowSelection, [rowId]: selected };
    const selection = store.config.features.selection;
    if (selection) {
      const model = deriveModel(store);
      selection.onSelectionChange?.(
        model.rows.filter((row) => rowSelection[row.id]).map((row) => row.data),
      );
    }
    return { ...state, rowSelection };
  });

const TableDataRow = <TData extends RowData>({
  tableAtom,
  row,
  virtualIndex,
  measureRef,
}: {
  tableAtom: TableAtom<TData>;
  row: DataTableModelRow<TData>;
  virtualIndex?: number;
  measureRef?: ((element: HTMLTableRowElement | null) => void) | undefined;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const model = deriveModel(store);
  const selection = store.config.features.selection;
  const selectable =
    !!selection && (selection.isRowSelectable?.(row.data) ?? true);
  const draggable = canDragRows(store);
  return (
    <TableRow
      ref={measureRef}
      data-index={virtualIndex}
      aria-rowindex={virtualIndex === undefined ? undefined : virtualIndex + 2}
      className={cn(
        "group/row data-[drop-position=before]:[&>td]:border-primary data-[drop-position=after]:[&>td]:border-primary h-16 data-[drag-source=true]:opacity-40 data-[drop-position=after]:[&>td]:border-b-2 data-[drop-position=before]:[&>td]:border-t-2",
        store.config.onRowClicked && "cursor-pointer",
      )}
      data-state={store.state.rowSelection[row.id] && "selected"}
      data-table-row={row.id}
      onClick={() => store.config.onRowClicked?.(row.data)}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          store.config.onRowClicked &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          store.config.onRowClicked(row.data);
        }
      }}
      tabIndex={store.config.onRowClicked ? 0 : undefined}
    >
      {selection ? (
        <TableCell
          className="w-10 pr-0"
          onClick={(event) => event.stopPropagation()}
        >
          <Checkbox
            aria-label={store.config.labels.selectRow}
            checked={!!store.state.rowSelection[row.id]}
            disabled={!selectable}
            onCheckedChange={(checked) =>
              toggleRow(store, setStore, row.id, checked)
            }
          />
        </TableCell>
      ) : null}
      {draggable ? (
        <TableCell className="w-10 pr-0">
          <DragHandle tableAtom={tableAtom} />
        </TableCell>
      ) : null}
      {model.visibleColumns.map((column) => (
        <TableCell
          className={cn(
            "min-w-24 overflow-hidden has-[[data-slot=data-table-boolean-cell]]:relative has-[[data-slot=data-table-boolean-cell]]:p-0 has-[[data-slot=data-table-list-cell]]:relative has-[[data-slot=data-table-list-cell]]:p-0",
            column.colDef.truncate ? "whitespace-nowrap" : "whitespace-normal",
          )}
          key={column.id}
          style={{ width: column.width }}
        >
          <div className={cn("min-w-0", column.colDef.truncate && "truncate")}>
            {renderCell(row, column, store.config.locale, store.config.labels)}
          </div>
        </TableCell>
      ))}
      {hasRowActionMenu(store) ? (
        <TableCell
          className="bg-background group-data-[state=selected]/row:bg-muted sticky right-0 z-20 w-10 min-w-10 cursor-default p-0 transition-colors group-hover/row:bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))]"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex h-16 items-center justify-end pr-1">
            <DataTableRowActionMenu row={row} tableAtom={tableAtom} />
          </div>
        </TableCell>
      ) : null}
    </TableRow>
  );
};

const GroupActions = ({
  actions,
  groupId,
  title,
}: {
  actions?: readonly DataTableGroupAction[] | undefined;
  groupId: string;
  title: string;
}) => {
  const visible = actions?.filter(
    (action) => !action.visible || action.visible(groupId),
  );
  if (!visible?.length) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        onClick={(event) => event.stopPropagation()}
        render={
          <Button size="icon-sm" variant="ghost">
            <span className="sr-only">{title}</span>
            <MoreHorizontal />
          </Button>
        }
      />
      <DropdownMenuContent
        align="end"
        onClick={(event) => event.stopPropagation()}
      >
        <DropdownMenuGroup>
          {visible.map((action) => (
            <DropdownMenuItem
              key={action.name}
              onClick={() => action.onClick(groupId)}
              variant={action.variant ?? "default"}
            >
              {action.icon} {action.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const GroupHeaderRow = <TData extends RowData>({
  tableAtom,
  section,
  colSpan,
  virtualIndex,
  measureRef,
}: {
  tableAtom: TableAtom<TData>;
  section: GroupSection<TData>;
  colSpan: number;
  virtualIndex?: number;
  measureRef?: (element: HTMLTableRowElement | null) => void;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const collapsed = !!store.state.collapsedGroups[section.key];
  return (
    <TableRow
      ref={measureRef}
      data-index={virtualIndex}
      aria-rowindex={virtualIndex === undefined ? undefined : virtualIndex + 2}
      className="bg-muted/40 hover:bg-accent! cursor-pointer"
      onClick={() =>
        changeState(setStore, (state) => ({
          ...state,
          collapsedGroups: {
            ...state.collapsedGroups,
            [section.key]: !collapsed,
          },
        }))
      }
    >
      <TableCell className="p-0" colSpan={colSpan}>
        <div className="sticky left-0 flex w-[100cqw] max-w-full items-center gap-2 py-2 pr-1 pl-2">
          <button
            aria-expanded={!collapsed}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left font-medium"
            style={{ paddingLeft: section.depth * 20 }}
            type="button"
          >
            {collapsed ? (
              <ChevronRight className="size-4 shrink-0" />
            ) : (
              <ChevronDown className="size-4 shrink-0" />
            )}
            <span className="min-w-0 flex-1 truncate">
              {section.field.renderGroupLabel?.(
                section.groupId,
                section.rows.map((row) => row.data),
              ) ?? section.groupId}
            </span>
          </button>
          <Badge className="shrink-0" variant="secondary">
            {section.rows.length}
          </Badge>
          <GroupActions
            actions={section.field.actions}
            groupId={section.groupId}
            title={section.field.actionsLabel ?? store.config.labels.actions}
          />
        </div>
      </TableCell>
    </TableRow>
  );
};

const GroupedTable = <TData extends RowData>({
  tableAtom,
  sections,
}: {
  tableAtom: TableAtom<TData>;
  sections: GroupSection<TData>[];
}) => {
  const [store] = useTableAtom(tableAtom);
  const model = deriveModel(store);
  const extra =
    (store.config.features.selection ? 1 : 0) +
    (hasRowActionMenu(store) ? 1 : 0) +
    (canDragRows(store) ? 1 : 0);
  const renderSections = (items: GroupSection<TData>[]): ReactNode =>
    items.flatMap((section) => {
      const collapsed = !!store.state.collapsedGroups[section.key];
      const targetKey = getGroupDropKey(section.field.id, section.groupId);
      const body = (
        <TableBody
          className="data-[drop-target=true]:outline-primary relative data-[drop-target=true]:z-30 data-[drop-target=true]:outline-2 data-[drop-target=true]:-outline-offset-2 data-[drop-target=true]:[&>tr]:border-transparent data-[drop-target=true]:[&>tr>td:last-child]:z-0"
          data-table-group={section.field.onMoveToGroup ? targetKey : undefined}
          key={section.key}
        >
          <GroupHeaderRow
            tableAtom={tableAtom}
            section={section}
            colSpan={model.visibleColumns.length + extra}
          />
          {!collapsed && !section.children.length
            ? section.rows.length
              ? section.rows.map((row) => (
                  <RowIdContext.Provider
                    key={`${section.key}:${row.id}`}
                    value={row.id}
                  >
                    <TableDataRow row={row} tableAtom={tableAtom} />
                  </RowIdContext.Provider>
                ))
              : [
                  <TableRow key={`${section.key}:empty`}>
                    <TableCell
                      className="text-muted-foreground h-16"
                      colSpan={model.visibleColumns.length + extra}
                    >
                      {section.field.renderEmptyGroup?.(section.groupId) ??
                        store.config.labels.empty}
                    </TableCell>
                  </TableRow>,
                ]
            : null}
        </TableBody>
      );
      return !collapsed && section.children.length
        ? [body, renderSections(section.children)]
        : [body];
    });
  return <>{renderSections(sections)}</>;
};

const ColumnHeaderMenu = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const columnId = useRequiredId(ColumnIdContext);
  const model = deriveModel(store);
  const column = model.columns.find(({ id }) => id === columnId);
  if (!column) return null;
  const sortColumns = getDataTableSortColumns([column]);
  const filterColumns = getDataTableFilterColumns([column]);
  const filteringEnabled =
    store.config.features.filtering !== false && filterColumns.length > 0;
  const ownsFilter = (id: string) =>
    id === column.id ||
    getDataTableFieldColumns(column).some((field) => field.id === id);
  const activeFilters = (store.state.filters ?? []).filter(({ id }) =>
    ownsFilter(id),
  );
  const filterEditor = (field: DataTableColumn<TData>) => (
    <FilterEditor
      column={field}
      rows={model.rows}
      current={store.state.filters?.find((filter) => filter.id === field.id)}
      labels={store.config.labels}
      onChange={(filter) =>
        changeState(setStore, (state) =>
          withColumnFilter(state, field.id, filter),
        )
      }
    />
  );
  const sortingEnabled =
    store.config.features.sorting !== false && sortColumns.length > 0;
  const hidingEnabled =
    store.config.features.columnVisibility !== false &&
    column.colDef.hideable !== false;
  const ownsSort = (id: string) =>
    id === column.id || sortColumns.some((field) => field.id === id);
  const sort = store.state.sort?.find(({ id }) => ownsSort(id));
  const update = (next: (state: DataTableState) => DataTableState) =>
    changeState(setStore, next);
  const setSort = (id: string, direction: SortDirection) =>
    update((state) => ({
      ...state,
      sort: [{ id, direction }],
      page: 0,
    }));
  const label = columnLabel(column);
  const sortItems = (field: DataTableColumn<TData>) => (
    <>
      <DropdownMenuItem onClick={() => setSort(field.id, "asc")}>
        <ArrowUp /> {store.config.labels.sortAsc}
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => setSort(field.id, "desc")}>
        <ArrowDown /> {store.config.labels.sortDesc}
      </DropdownMenuItem>
    </>
  );

  if (!sortingEnabled && !hidingEnabled && !filteringEnabled) {
    return <div className="truncate px-2">{column.colDef.headerName}</div>;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label={label}
            aria-description={
              activeFilters.length
                ? `${store.config.labels.filters}: ${activeFilters.length}`
                : undefined
            }
            className="absolute inset-0 h-full w-full min-w-0 justify-start rounded-none px-2 pr-4 focus-visible:ring-inset"
            variant="ghost"
          >
            <span className="truncate">{column.colDef.headerName}</span>
            {activeFilters.length ? <ListFilter /> : null}
            {sort ? (
              sort.direction === "desc" ? (
                <ArrowDown />
              ) : (
                <ArrowUp />
              )
            ) : null}
          </Button>
        }
      />
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuGroup>
          {sortingEnabled ? (
            <>
              {column.colDef.fields?.length
                ? sortColumns.map((field) => (
                    <DropdownMenuSub key={field.id}>
                      <DropdownMenuSubTrigger>
                        {columnLabel(field)}
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent>
                        <DropdownMenuGroup>
                          {sortItems(field)}
                        </DropdownMenuGroup>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  ))
                : sortItems(column)}
              {sort ? (
                <DropdownMenuItem
                  onClick={() =>
                    update((state) => ({
                      ...state,
                      sort: state.sort?.filter(({ id }) => !ownsSort(id)),
                    }))
                  }
                >
                  <X /> {store.config.labels.sortClear}
                </DropdownMenuItem>
              ) : null}
            </>
          ) : null}
          {sortingEnabled && filteringEnabled ? (
            <DropdownMenuSeparator />
          ) : null}
          {filteringEnabled ? (
            <>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <ListFilter />
                  {store.config.labels.filters}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-80 max-w-[calc(100vw-2rem)]">
                  {column.colDef.fields?.length ? (
                    <DropdownMenuGroup>
                      {filterColumns.map((field) => (
                        <DropdownMenuSub key={field.id}>
                          <DropdownMenuSubTrigger>
                            {columnLabel(field)}
                            {activeFilters.some(
                              (filter) => filter.id === field.id,
                            ) ? (
                              <Check />
                            ) : null}
                          </DropdownMenuSubTrigger>
                          <DropdownMenuSubContent className="w-80 max-w-[calc(100vw-2rem)]">
                            {filterEditor(field)}
                          </DropdownMenuSubContent>
                        </DropdownMenuSub>
                      ))}
                    </DropdownMenuGroup>
                  ) : (
                    filterEditor(column)
                  )}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              {activeFilters.length ? (
                <DropdownMenuItem
                  onClick={() =>
                    update((state) => {
                      const filters = state.filters?.filter(
                        ({ id }) => !ownsFilter(id),
                      );
                      return {
                        ...state,
                        page: 0,
                        filters: filters?.length ? filters : undefined,
                      };
                    })
                  }
                >
                  <X />
                  {store.config.labels.filterClear}
                </DropdownMenuItem>
              ) : null}
            </>
          ) : null}
          {(sortingEnabled || filteringEnabled) && hidingEnabled ? (
            <DropdownMenuSeparator />
          ) : null}
          {hidingEnabled ? (
            <DropdownMenuItem
              onClick={() =>
                update((state) => ({
                  ...state,
                  columnVisibility: {
                    ...state.columnVisibility,
                    [column.id]: false,
                  },
                }))
              }
            >
              <EyeOff /> {store.config.labels.hideColumn}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const DataTableHeader = <TData extends RowData>({
  tableAtom,
  sticky,
}: {
  tableAtom: TableAtom<TData>;
  sticky?: boolean;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const model = deriveModel(store);
  const selection = store.config.features.selection;
  const grouped = getActiveGrouping(store).length > 0;
  const draggable = canDragRows(store);
  const selectableRows = getDataTableSelectableRows(
    model,
    grouped,
    selection ? selection.isRowSelectable : undefined,
  );
  const allSelected =
    selectableRows.length > 0 &&
    selectableRows.every((row) => store.state.rowSelection[row.id]);
  const someSelected = selectableRows.some(
    (row) => store.state.rowSelection[row.id],
  );
  return (
    <TableHeader
      className={
        sticky
          ? "bg-background after:border-border sticky top-0 z-30 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:border-b [&_tr]:border-b-0"
          : undefined
      }
    >
      <TableRow aria-rowindex={sticky ? 1 : undefined}>
        {selection ? (
          <TableHead className="w-10 pr-0">
            <Checkbox
              aria-label={store.config.labels.selectAllRows}
              checked={allSelected}
              indeterminate={someSelected && !allSelected}
              onCheckedChange={(checked) => {
                changeState(setStore, (state) => {
                  const rowSelection = { ...state.rowSelection };
                  selectableRows.forEach(
                    (row) => (rowSelection[row.id] = checked),
                  );
                  selection.onSelectionChange?.(
                    model.rows
                      .filter((row) => rowSelection[row.id])
                      .map((row) => row.data),
                  );
                  return { ...state, rowSelection };
                });
              }}
            />
          </TableHead>
        ) : null}
        {draggable ? <TableHead className="w-10" /> : null}
        {model.visibleColumns.map((column) => {
          const direction = store.state.sort?.find(
            ({ id }) => id === column.id,
          )?.direction;
          return (
            <TableHead
              aria-sort={
                direction === "asc"
                  ? "ascending"
                  : direction === "desc"
                    ? "descending"
                    : undefined
              }
              className="relative h-12 p-0"
              key={column.id}
              scope="col"
              style={{ width: column.width }}
            >
              <ColumnIdContext.Provider value={column.id}>
                <ColumnHeaderMenu tableAtom={tableAtom} />
                <ResizeHandle tableAtom={tableAtom} />
              </ColumnIdContext.Provider>
            </TableHead>
          );
        })}
        {hasRowActionMenu(store) ? <TableHead className="w-10" /> : null}
      </TableRow>
    </TableHeader>
  );
};

type DataTableVirtualViewport = {
  element: HTMLDivElement | null;
  headerHeight: number;
  pageOffset?: number | undefined;
  options: DataTableVirtualizationOptions;
};

type VirtualRow<TData extends RowData> =
  | { key: string; kind: "data"; row: DataTableModelRow<TData> }
  | { key: string; kind: "header" | "empty"; section: GroupSection<TData> };

const VirtualTableRows = <TData extends RowData>({
  tableAtom,
  rows,
  sections,
  viewport,
  colSpan,
}: {
  tableAtom: TableAtom<TData>;
  rows: readonly DataTableModelRow<TData>[];
  sections: GroupSection<TData>[];
  viewport: DataTableVirtualViewport;
  colSpan: number;
}) => {
  const [{ state, config }] = useTableAtom(tableAtom);
  const { element: scrollElement, headerHeight } = viewport;
  const pageScroll = viewport.options.scroll === "page";
  const scrollMargin = viewport.pageOffset ?? headerHeight;
  const entries = useMemo(() => {
    const result: VirtualRow<TData>[] = [];
    const addSections = (groups: GroupSection<TData>[]) => {
      for (const section of groups) {
        result.push({ key: `${section.key}/header`, kind: "header", section });
        if (state.collapsedGroups[section.key]) continue;
        if (section.children.length) addSections(section.children);
        else if (section.rows.length) {
          for (const row of section.rows) {
            result.push({
              key: `${section.key}/row:${row.id}`,
              kind: "data",
              row,
            });
          }
        } else
          result.push({ key: `${section.key}/empty`, kind: "empty", section });
      }
    };
    if (sections.length) addSections(sections);
    else
      for (const row of rows)
        result.push({ key: `row:${row.id}`, kind: "data", row });
    return result;
  }, [rows, sections, state.collapsedGroups]);

  useLayoutEffect(() => {
    if (!pageScroll && scrollElement) scrollElement.scrollTop = 0;
  }, [
    pageScroll,
    scrollElement,
    state.page,
    state.pageSize,
    state.globalFilter,
    state.filters,
    state.sort,
    state.grouping,
  ]);

  const options = {
    count: entries.length,
    getItemKey: useCallback((index: number) => entries[index]!.key, [entries]),
    estimateSize: () => viewport.options.estimateRowHeight ?? 64,
    overscan: viewport.options.overscan ?? 5,
    scrollMargin,
  };
  // Keep the mutable virtualizers local; only the active range reaches the JSX.
  // oxlint-disable-next-line react/incompatible-library
  const tableVirtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    ...options,
    enabled: !pageScroll,
    getScrollElement: () => scrollElement,
    scrollPaddingStart: headerHeight,
  });
  // oxlint-disable-next-line react/incompatible-library
  const pageVirtualizer = useWindowVirtualizer<HTMLTableRowElement>({
    ...options,
    enabled: pageScroll && viewport.pageOffset !== undefined,
  });
  const virtualizer = pageScroll ? pageVirtualizer : tableVirtualizer;
  const items = virtualizer.getVirtualItems();
  const first = items[0];
  const last = items.at(-1);
  const before = first ? first.start - scrollMargin : 0;
  const after =
    virtualizer.getTotalSize() - (last ? last.end - scrollMargin : 0);
  // Keep native table layout so column widths and horizontally sticky cells still work.
  const spacer = (height: number) =>
    height > 0 ? (
      <tr aria-hidden="true">
        <td
          colSpan={Math.max(1, colSpan)}
          className="border-0 p-0"
          style={{ height }}
        />
      </tr>
    ) : null;

  return (
    <>
      {spacer(before)}
      {items.map(({ index, key }) => {
        const entry = entries[index]!;
        if (entry.kind === "data")
          return (
            <TableDataRow
              key={key}
              measureRef={virtualizer.measureElement}
              row={entry.row}
              tableAtom={tableAtom}
              virtualIndex={index}
            />
          );
        if (entry.kind === "header")
          return (
            <GroupHeaderRow
              key={key}
              measureRef={virtualizer.measureElement}
              section={entry.section}
              colSpan={colSpan}
              tableAtom={tableAtom}
              virtualIndex={index}
            />
          );
        return (
          <TableRow
            key={key}
            ref={virtualizer.measureElement}
            data-index={index}
            aria-rowindex={index + 2}
          >
            <TableCell className="text-muted-foreground h-16" colSpan={colSpan}>
              {entry.section.field.renderEmptyGroup?.(entry.section.groupId) ??
                config.labels.empty}
            </TableCell>
          </TableRow>
        );
      })}
      {spacer(after)}
    </>
  );
};

const DataTableBody = <TData extends RowData>({
  tableAtom,
  viewport,
}: {
  tableAtom: TableAtom<TData>;
  viewport?: DataTableVirtualViewport;
}) => {
  const styles = useContext(DataTableStylesContext);
  const [store] = useTableAtom(tableAtom);
  const model = deriveModel(store);
  const fields = getActiveGrouping(store);
  const grouped = fields.length > 0;
  const rows = grouped ? model.sortedRows : model.pageRows;
  const sections = useMemo(
    () => groupDataTableRows(rows, fields),
    [rows, fields],
  );
  const colSpan =
    model.visibleColumns.length +
    (store.config.features.selection ? 1 : 0) +
    (hasRowActionMenu(store) ? 1 : 0) +
    (canDragRows(store) ? 1 : 0);
  const showGroups =
    sections.length &&
    (rows.length || !store.config.status.loading) &&
    !store.config.status.error;
  if (showGroups && !viewport) {
    return <GroupedTable tableAtom={tableAtom} sections={sections} />;
  }
  return (
    <TableBody>
      {store.config.status.error ||
      (!showGroups && !rows.length && !store.config.status.loading) ? (
        <TableRow>
          <TableCell
            data-table-slot={store.config.status.error ? "error" : "empty"}
            className={cn(
              "h-24 text-center",
              store.config.status.error
                ? styles?.feedback?.error
                : styles?.feedback?.empty,
            )}
            colSpan={Math.max(colSpan, 1)}
          >
            {store.config.status.error ??
              store.config.status.empty ??
              store.config.labels.empty}
          </TableCell>
        </TableRow>
      ) : !showGroups && store.config.status.loading && !rows.length ? (
        <TableRow>
          <TableCell
            data-table-slot="loading"
            className={cn("h-24 p-0", styles?.feedback?.loading)}
            colSpan={Math.max(colSpan, 1)}
          >
            <Loading
              className="sticky left-0 w-[100cqw] max-w-full px-2"
              label={store.config.labels.loading}
            />
          </TableCell>
        </TableRow>
      ) : viewport ? (
        <VirtualTableRows
          colSpan={colSpan}
          rows={rows}
          sections={sections}
          tableAtom={tableAtom}
          viewport={viewport}
        />
      ) : (
        rows.map((row) => (
          <RowIdContext.Provider key={row.id} value={row.id}>
            <TableDataRow row={row} tableAtom={tableAtom} />
          </RowIdContext.Provider>
        ))
      )}
    </TableBody>
  );
};

const GalleryImage = ({ src, alt }: { src: string; alt: string }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="aspect-video w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
};

const GalleryTag = <TData extends RowData>({
  row,
  column,
  icon,
  locale,
  labels,
}: {
  row: DataTableModelRow<TData>;
  column: DataTableColumn<TData>;
  icon?: ReactNode;
  locale: string;
  labels: DataTableMessages;
}) => {
  const value = row.values.get(column.id);
  if ((value == null || value === "") && !column.colDef.cellRenderer)
    return null;
  const content = renderCell(row, column, locale, labels);
  // Renderers may return badges, links, or invitation actions. Never nest those
  // inside another badge; only uncustomized column values get a default badge.
  return column.colDef.cellRenderer || column.colDef.valueFormatter ? (
    <div className="flex min-w-0 items-center gap-1">
      {icon}
      {content}
    </div>
  ) : (
    <Badge variant="secondary">
      {icon}
      {content}
    </Badge>
  );
};

const GalleryCard = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store, setStore] = useTableAtom(tableAtom);
  const rowId = useRequiredId(RowIdContext);
  const model = deriveModel(store);
  const row = model.sortedRows.find((candidate) => candidate.id === rowId);
  const gallery = store.config.features.gallery;
  if (!row || !gallery) return null;
  const find = (id?: string) =>
    id ? model.columns.find((column) => column.id === id) : undefined;
  const name = find(gallery.name);
  const description = find(gallery.description);
  const tagIds = [
    ...new Set(gallery.tags ?? (gallery.tag ? [gallery.tag] : [])),
  ];
  const imageSrc = gallery.image?.getSrc(row.data);
  const selection = store.config.features.selection;
  const selectable =
    !!selection && (selection.isRowSelectable?.(row.data) ?? true);
  const draggable = canDragRows(store);
  return (
    <Card
      className={cn(
        "data-[drop-position=before]:border-t-primary data-[drop-position=after]:border-b-primary relative gap-3 data-[drag-source=true]:opacity-40 data-[drop-position=after]:border-b-2 data-[drop-position=before]:border-t-2",
        store.config.onRowClicked && "cursor-pointer",
      )}
      data-table-row={row.id}
      onClick={() => store.config.onRowClicked?.(row.data)}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          store.config.onRowClicked &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          store.config.onRowClicked(row.data);
        }
      }}
      tabIndex={store.config.onRowClicked ? 0 : undefined}
    >
      {imageSrc ? (
        <GalleryImage
          key={imageSrc}
          src={imageSrc}
          alt={gallery.image?.getAlt?.(row.data) ?? ""}
        />
      ) : null}
      <CardHeader
        className={cn("relative", hasRowActionMenu(store) && "pr-12")}
      >
        {selection || draggable ? (
          <div className="flex items-center gap-2">
            {selection ? (
              <Checkbox
                aria-label={store.config.labels.selectRow}
                checked={!!store.state.rowSelection[row.id]}
                disabled={!selectable}
                onCheckedChange={(checked) =>
                  toggleRow(store, setStore, row.id, checked)
                }
                onClick={(event) => event.stopPropagation()}
              />
            ) : null}
            {draggable ? <DragHandle tableAtom={tableAtom} /> : null}
          </div>
        ) : null}
        <CardTitle>
          {name
            ? renderCell(row, name, store.config.locale, store.config.labels)
            : row.id}
        </CardTitle>
        {tagIds.length ? (
          <div className="flex flex-wrap items-center gap-2">
            {tagIds.map((id) => {
              const column = find(id);
              return column ? (
                <GalleryTag
                  key={id}
                  row={row}
                  column={column}
                  locale={store.config.locale}
                  labels={store.config.labels}
                  icon={id === gallery.tag ? gallery.tagIcon : undefined}
                />
              ) : null;
            })}
          </div>
        ) : null}
        {description ? (
          <div className="text-muted-foreground line-clamp-3 text-sm">
            {renderCell(
              row,
              description,
              store.config.locale,
              store.config.labels,
            )}
          </div>
        ) : null}
        {hasRowActionMenu(store) ? (
          <div
            className="absolute top-0 right-4"
            onClick={(event) => event.stopPropagation()}
          >
            <DataTableRowActionMenu row={row} tableAtom={tableAtom} />
          </div>
        ) : null}
      </CardHeader>
    </Card>
  );
};

const DataTableGallery = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const styles = useContext(DataTableStylesContext);
  const [store, setStore] = useTableAtom(tableAtom);
  const model = deriveModel(store);
  const fields = getActiveGrouping(store);
  const rows = fields.length ? model.sortedRows : model.pageRows;
  const sections = groupDataTableRows(rows, fields);
  if (store.config.status.error) {
    return (
      <div
        data-table-slot="error"
        className={cn(
          "text-destructive rounded-lg border border-dashed p-10 text-center",
          styles?.feedback?.error,
        )}
      >
        {store.config.status.error}
      </div>
    );
  }
  if (store.config.status.loading && !rows.length) {
    return (
      <div
        data-table-slot="loading"
        className={cn(
          "rounded-lg border border-dashed p-10 text-center",
          styles?.feedback?.loading,
        )}
      >
        <Loading label={store.config.labels.loading} />
      </div>
    );
  }
  if (!rows.length && !sections.length) {
    return (
      <div
        data-table-slot="empty"
        className={cn(
          "text-muted-foreground rounded-lg border border-dashed p-10 text-center",
          styles?.feedback?.empty,
        )}
      >
        {store.config.status.empty ?? store.config.labels.empty}
      </div>
    );
  }
  if (!fields.length) {
    return (
      <div
        data-table-slot="gallery"
        className={cn(
          "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
          styles?.gallery,
        )}
      >
        {rows.map((row) => (
          <RowIdContext.Provider key={row.id} value={row.id}>
            <GalleryCard tableAtom={tableAtom} />
          </RowIdContext.Provider>
        ))}
      </div>
    );
  }
  const renderSections = (sections: GroupSection<TData>[]): ReactNode =>
    sections.map((section) => {
      const collapsed = !!store.state.collapsedGroups[section.key];
      const targetKey = getGroupDropKey(section.field.id, section.groupId);
      const toggleCollapsed = () =>
        changeState(setStore, (state) => ({
          ...state,
          collapsedGroups: {
            ...state.collapsedGroups,
            [section.key]: !collapsed,
          },
        }));
      return (
        <section
          className="data-[drop-target=true]:ring-primary space-y-3 rounded-lg transition-shadow data-[drop-target=true]:ring-2"
          data-table-group={section.field.onMoveToGroup ? targetKey : undefined}
          key={section.key}
        >
          <div
            className="hover:bg-accent flex cursor-pointer items-center gap-2 rounded-lg border p-3 transition-colors"
            onClick={toggleCollapsed}
          >
            <button
              aria-expanded={!collapsed}
              className="flex flex-1 cursor-pointer items-center gap-2 text-left font-medium"
              type="button"
            >
              {collapsed ? (
                <ChevronRight className="size-4" />
              ) : (
                <ChevronDown className="size-4" />
              )}
              <span className="flex-1">
                {section.field.renderGroupLabel?.(
                  section.groupId,
                  section.rows.map((row) => row.data),
                ) ?? section.groupId}
              </span>
              <Badge variant="secondary">{section.rows.length}</Badge>
            </button>
            <GroupActions
              actions={section.field.actions}
              groupId={section.groupId}
              title={section.field.actionsLabel ?? store.config.labels.actions}
            />
          </div>
          {!collapsed ? (
            section.children.length ? (
              renderSections(section.children)
            ) : section.rows.length ? (
              <div
                data-table-slot="gallery"
                className={cn(
                  "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
                  styles?.gallery,
                )}
              >
                {section.rows.map((row) => (
                  <RowIdContext.Provider
                    key={`${section.key}:${row.id}`}
                    value={row.id}
                  >
                    <GalleryCard tableAtom={tableAtom} />
                  </RowIdContext.Provider>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground rounded-lg border border-dashed p-8 text-center">
                {section.field.renderEmptyGroup?.(section.groupId) ??
                  store.config.labels.empty}
              </div>
            )
          ) : null}
        </section>
      );
    });
  return <div className="space-y-4">{renderSections(sections)}</div>;
};

const DataTablePagination = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const styles = useContext(DataTableStylesContext);
  const [store, setStore] = useTableAtom(tableAtom);
  const model = deriveModel(store);
  const pagination = store.config.features.pagination ?? false;
  const clientGrouping =
    pagination !== false &&
    pagination.mode === "client" &&
    getActiveGrouping(store).length > 0;
  const paginationVisible = pagination !== false && !clientGrouping;
  const pageIndex = store.state.page;
  const maxPageIndex = model.pageCount - 1;
  useLayoutEffect(() => {
    if (paginationVisible && pageIndex > maxPageIndex) {
      changeState(setStore, (state) => ({
        ...state,
        page: maxPageIndex,
      }));
    }
  }, [maxPageIndex, pageIndex, paginationVisible, setStore]);
  if (!paginationVisible) return null;
  const selected = model.rows.filter(
    (row) => store.state.rowSelection[row.id],
  ).length;
  const setPagination = (next: Pick<QueryType, "page" | "pageSize">) =>
    changeState(setStore, (state) => ({ ...state, ...next }));
  return (
    <div
      data-table-slot="pagination"
      className={cn("shrink-0 pt-4", styles?.pagination)}
    >
      <Pagination
        pageSizeContentClassName={styles?.popup?.select}
        locale={store.config.locale}
        messages={{ [store.config.locale]: store.config.labels }}
        onPageChange={(page) =>
          setPagination({ page, pageSize: store.state.pageSize })
        }
        onPageSizeChange={(pageSize) => setPagination({ page: 0, pageSize })}
        page={Math.min(store.state.page, model.pageCount - 1)}
        pageCount={model.pageCount}
        pageSize={store.state.pageSize}
        pageSizes={pagination.pageSizes}
        selectedRows={selected}
        totalRows={model.totalRows}
      />
    </div>
  );
};

type HydratedDataTableProps<TData extends RowData> = DataTableProps<TData> & {
  persistedUiState: DataTablePersistedUiState;
  setPersistedUiState: (state: DataTablePersistedUiState) => void;
};

const getTableLayoutClass = (
  virtualization: DataTableFeatures<RowData>["virtualization"],
) =>
  virtualization &&
  virtualization !== true &&
  virtualization.scroll === "internal"
    ? "flex min-h-0 flex-1 flex-col"
    : undefined;

const HydratedDataTable = <TData extends RowData>({
  persistedUiState,
  setPersistedUiState,
  ...props
}: HydratedDataTableProps<TData>) => {
  const [initialGrouping] = useState(() => {
    const grouping = props.features?.grouping;
    return grouping && grouping.initial ? grouping.initial : [];
  });
  const [transientUiAtom] = useState(() =>
    Atom.make<DataTableTransientUiState>(
      transientUiFromState(DEFAULT_UI_STATE),
    ),
  );
  const [transientUiState, setTransientUiState] = useAtom(transientUiAtom);
  const uiState: DataTableUiState = useMemo(
    () => ({
      ...persistedUiState,
      ...transientUiState,
      grouping: persistedUiState.grouping ?? initialGrouping,
    }),
    [persistedUiState, transientUiState, initialGrouping],
  );
  const setUiState = useCallback(
    (state: DataTableUiState) => {
      setPersistedUiState(persistedUiFromState(state));
      setTransientUiState(transientUiFromState(state));
    },
    [setPersistedUiState, setTransientUiState],
  );
  const validatedConfig = resolveConfig(props, (state) => setUiState(state));
  const [tableAtom] = useState(() => {
    const initial = {
      rowData: props.rowData,
      columnDefs: props.columnDefs,
      config: validatedConfig,
      state: initialPublicState(props, uiState),
      controlledState: props.state,
    };
    return Atom.make<DataTableStore<TData>>({
      ...initial,
      model: buildDataTableModel(initial),
    });
  });
  const setStore = useAtomSet(tableAtom);

  useLayoutEffect(() => {
    setStore((store) => {
      const features = props.features ?? {};
      const selection = features.selection;
      const config: ResolvedConfig<TData> = {
        getRowId:
          (selection && selection.getRowId) || props.getRowId || undefined,
        onStateChange: props.onStateChange,
        onUiStateChange: (state) => setUiState(state),
        status: props.status ?? {},
        features,
        onRowClicked: props.onRowClicked,
        labels: dataTableMessages(props.locale, props.messages),
        locale: props.locale ?? "en",
      };
      const state = {
        ...store.state,
        ...uiState,
        ...queryFromState(props.state ?? store.state),
      };
      const modelChanged =
        store.rowData !== props.rowData ||
        store.columnDefs !== props.columnDefs ||
        !sameDataTableState(store.state, state) ||
        store.config.getRowId !== config.getRowId ||
        store.config.features.pagination !== config.features.pagination;
      const next = {
        ...store,
        rowData: props.rowData,
        columnDefs: props.columnDefs,
        config,
        controlledState: props.state,
        state,
      };
      return modelChanged
        ? { ...next, model: buildDataTableModel(next) }
        : next;
    });
  }, [
    props.columnDefs,
    props.features,
    props.getRowId,
    props.locale,
    props.messages,
    props.onRowClicked,
    props.onStateChange,
    props.rowData,
    props.state,
    props.status,
    setStore,
    setUiState,
    uiState,
  ]);

  return (
    <div
      className={cn(
        "w-full max-w-full min-w-0 rounded-md",
        getTableLayoutClass(props.features?.virtualization),
        props.className,
      )}
      data-table-root=""
    >
      <DataTableToolbar tableAtom={tableAtom} />
      <DataTableContent tableAtom={tableAtom} />
      <DataTablePagination tableAtom={tableAtom} />
    </div>
  );
};

export const DataTable = <TData extends RowData>(
  props: DataTableProps<TData>,
) => {
  const locale = useKrakstackLocale(props.locale);
  const [initialColumnVisibility] = useState(
    () => props.initialState?.columnVisibility ?? {},
  );
  const [persistedUiAtom] = useState(() => {
    const pathname = globalThis.window?.location.pathname ?? "/";
    const columnIds = normalizeDataTableColumns(props.columnDefs)
      .map(({ id }) => id)
      .join(",");
    const viewCapability = props.features?.gallery ? "gallery" : "table";
    return Atom.kvs({
      mode: "async",
      runtime: dataTableStorageRuntime,
      key: `data-table:${pathname}:${columnIds}:${viewCapability}:ui`,
      schema: DataTablePersistedUiStateSchema,
      defaultValue: () => ({
        ...persistedUiFromState(DEFAULT_UI_STATE),
        view: props.features?.gallery
          ? (props.initialState?.view ?? "table")
          : "table",
        grouping: props.features?.grouping
          ? (props.features.grouping.initial ?? [])
          : [],
      }),
    });
  });
  const [persistedUiResult, setPersistedUiState] = useAtom(persistedUiAtom);
  const persistedUiState = useMemo(
    () =>
      AsyncResult.isSuccess(persistedUiResult)
        ? {
            ...persistedUiResult.value,
            columnVisibility: {
              ...initialColumnVisibility,
              ...persistedUiResult.value.columnVisibility,
            },
          }
        : undefined,
    [initialColumnVisibility, persistedUiResult],
  );
  if (!persistedUiState || AsyncResult.isWaiting(persistedUiResult)) {
    return (
      <div
        aria-busy="true"
        className={cn(
          "invisible w-full max-w-full min-w-0 rounded-md",
          getTableLayoutClass(props.features?.virtualization),
          props.className,
        )}
        data-table-root=""
      />
    );
  }
  return (
    <DataTableStylesContext.Provider value={props.classNames}>
      <HydratedDataTable
        {...props}
        locale={locale}
        persistedUiState={persistedUiState}
        setPersistedUiState={setPersistedUiState}
      />
    </DataTableStylesContext.Provider>
  );
};

const DataTableContent = <TData extends RowData>({
  tableAtom,
}: {
  tableAtom: TableAtom<TData>;
}) => {
  const [store] = useTableAtom(tableAtom);
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(
    null,
  );
  const [headerHeight, setHeaderHeight] = useState(48);
  const [pageTable, setPageTable] = useState<HTMLDivElement | null>(null);
  const [pageOffset, setPageOffset] = useState<number>();
  useLayoutEffect(() => {
    const header = pageTable?.querySelector("thead");
    if (!pageTable || !header) return;
    const measure = () =>
      setPageOffset(window.scrollY + header.getBoundingClientRect().bottom);
    measure();
    window.addEventListener("resize", measure);
    const observer = globalThis.ResizeObserver
      ? new ResizeObserver(measure)
      : undefined;
    observer?.observe(document.body);
    observer?.observe(header);
    return () => {
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [pageTable]);
  useLayoutEffect(() => {
    const header = scrollElement?.querySelector("thead");
    if (!header) return;
    const measure = () =>
      setHeaderHeight(header.getBoundingClientRect().height);
    measure();
    if (!globalThis.ResizeObserver) return;
    const observer = new globalThis.ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, [scrollElement]);
  if (store.config.features.gallery && store.state.view === "gallery") {
    return <DataTableGallery tableAtom={tableAtom} />;
  }
  const model = deriveModel(store);
  const width = getDataTableWidth(
    model.visibleColumns,
    (store.config.features.selection ? 1 : 0) +
      (hasRowActionMenu(store) ? 1 : 0) +
      (canDragRows(store) ? 1 : 0),
  );
  const virtualization = store.config.features.virtualization;
  const fields = getActiveGrouping(store);
  const visibleCount = (sections: GroupSection<TData>[]): number =>
    sections.reduce(
      (count, section) =>
        count +
        1 +
        (store.state.collapsedGroups[section.key]
          ? 0
          : section.children.length
            ? visibleCount(section.children)
            : Math.max(1, section.rows.length)),
      0,
    );
  const automaticallyVirtualize =
    virtualization === undefined &&
    !store.config.status.error &&
    (fields.length
      ? visibleCount(groupDataTableRows(model.sortedRows, fields))
      : model.pageRows.length) >= 100;
  if ((virtualization || automaticallyVirtualize) && !canDragRows(store)) {
    const options =
      virtualization && virtualization !== true ? virtualization : {};
    const rowCount =
      !getActiveGrouping(store).length &&
      model.pageRows.length &&
      !store.config.status.error
        ? model.pageRows.length + 1
        : undefined;
    if (options.scroll === "page") {
      return (
        <div
          ref={setPageTable}
          data-table-page-virtualization=""
          className="[overflow-anchor:none]"
        >
          <ScrollArea className="@container max-w-full min-w-0">
            <Table
              aria-rowcount={rowCount}
              className="table-fixed"
              style={{ width: `max(100%, ${width}px)` }}
            >
              <DataTableHeader tableAtom={tableAtom} />
              <DataTableBody
                tableAtom={tableAtom}
                viewport={{
                  element: null,
                  headerHeight: 0,
                  pageOffset,
                  options,
                }}
              />
            </Table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
      );
    }
    const fillHeight = options.scroll === "internal";
    return (
      <ScrollAreaPrimitive.Root
        className={cn(
          "relative isolate max-w-full min-w-0",
          fillHeight && "flex min-h-0 flex-1 flex-col",
        )}
      >
        <ScrollAreaPrimitive.Viewport
          ref={setScrollElement}
          data-table-virtual-viewport=""
          className={cn(
            "@container [overflow-anchor:none] data-has-overflow-y:me-2.5 [&_[data-slot=table-container]]:overflow-visible",
            fillHeight && "min-h-0 flex-1",
          )}
          style={{
            maxHeight: fillHeight ? undefined : (options.height ?? 480),
            scrollPaddingTop: headerHeight,
          }}
        >
          <ScrollAreaPrimitive.Content>
            <Table
              aria-rowcount={rowCount}
              className="table-fixed"
              style={{ width: `max(100%, ${width}px)` }}
            >
              <DataTableHeader sticky tableAtom={tableAtom} />
              <DataTableBody
                tableAtom={tableAtom}
                viewport={{ element: scrollElement, headerHeight, options }}
              />
            </Table>
          </ScrollAreaPrimitive.Content>
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar
          className="data-vertical:h-auto"
          style={{ top: headerHeight }}
        />
        <ScrollBar orientation="horizontal" />
        <ScrollAreaPrimitive.Corner />
      </ScrollAreaPrimitive.Root>
    );
  }
  return (
    <ScrollArea className="@container max-w-full min-w-0">
      <Table className="table-fixed" style={{ width: `max(100%, ${width}px)` }}>
        <DataTableHeader tableAtom={tableAtom} />
        <DataTableBody tableAtom={tableAtom} />
      </Table>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
};

export const DataTableListCell = (props: DataTableListCellProps) => {
  const locale = useKrakstackLocale(props.locale);
  const resolvedProps = { ...props, locale };
  if (
    resolvedProps.options &&
    (resolvedProps.onAdd || resolvedProps.onRemove)
  ) {
    return <EditableDataTableListCell {...resolvedProps} />;
  }
  const { actionsLabel, itemActions, onItemClick, ...summaryProps } =
    resolvedProps;
  const labels = dataTableMessages(locale, resolvedProps.messages);
  const hasItems = resolvedProps.items.length > 0;
  if (!itemActions?.length && !hasItems) {
    return <DataTableListSummary {...summaryProps} />;
  }
  const menuLabel =
    actionsLabel ?? (itemActions?.length ? labels.actions : labels.listDetails);
  return (
    <div
      className="grid min-h-16 in-[[data-slot=table-cell]]:absolute in-[[data-slot=table-cell]]:inset-0 in-[[data-slot=table-cell]]:min-h-0"
      data-slot="data-table-list-cell"
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <DataTableListMenu
        actions={itemActions ?? []}
        display={resolvedProps.display}
        force={hasItems}
        label={menuLabel}
        items={resolvedProps.items}
        locale={locale}
        messages={resolvedProps.messages}
        onItemClick={onItemClick}
        trigger={
          <Button
            aria-label={menuLabel}
            className="h-full w-full min-w-0 justify-between rounded-none px-2 focus-visible:ring-inset"
            variant="ghost"
          >
            <DataTableListSummaryContent {...summaryProps} showMenu={false} />
            <ChevronDown />
          </Button>
        }
      />
    </div>
  );
};

const EditableDataTableListCell = ({
  emptyLabel,
  manageLabel,
  onAdd,
  onRemove,
  options,
  items,
  display,
  visibleCount,
  totalCount,
  actionsLabel,
  itemActions,
  onItemClick,
  locale = "en",
  messages,
}: EditableDataTableListCellProps & DataTableListCellActionsProps) => {
  const [selected, setSelected] = useState([...items]);
  const [previousItems, setPreviousItems] = useState(items);
  if (previousItems !== items) {
    setPreviousItems(items);
    setSelected([...items]);
  }
  const selectedValues = new Set(selected.map((item) => item.value));
  const available = options.filter((item) => !selectedValues.has(item.value));
  const canAdd = !!onAdd && available.length > 0;
  const selectedTotal =
    totalCount === undefined
      ? selected.length
      : totalCount + selected.length - items.length;
  const labels = dataTableMessages(locale, messages);
  const actions: DataTableItemAction<DataTableListItem>[] = [
    ...(itemActions ?? []),
    ...(onRemove
      ? [
          {
            id: "data-table-list-remove",
            closeOnClick: false,
            name: labels.removeItem,
            icon: <Trash2 />,
            variant: "destructive" as const,
            onClick: (item: DataTableListItem) => {
              if (item.value === undefined) return;
              onRemove(item.value);
              setSelected((current) =>
                current.filter((candidate) => candidate.value !== item.value),
              );
            },
          },
        ]
      : []),
  ];
  return (
    <div
      data-slot="data-table-list-cell"
      className="grid min-h-16 in-[[data-slot=table-cell]]:absolute in-[[data-slot=table-cell]]:inset-0 in-[[data-slot=table-cell]]:min-h-0"
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <DataTableListMenu
        actions={actions}
        addEmptyLabel={emptyLabel}
        addLabel={labels.addItem}
        addOptions={canAdd ? available : undefined}
        addSearchLabel={manageLabel}
        display={display}
        force
        items={selected}
        onItemClick={onItemClick}
        label={actionsLabel ?? manageLabel}
        locale={locale}
        messages={messages}
        onAdd={
          canAdd
            ? (item) => {
                onAdd(item.value);
                setSelected((current) => [...current, item]);
              }
            : undefined
        }
        trigger={
          <Button
            aria-label={manageLabel}
            className="h-full w-full min-w-0 justify-between rounded-none px-2 focus-visible:ring-inset"
            variant="ghost"
          >
            <DataTableListSummaryContent
              emptyLabel={emptyLabel}
              items={selected}
              display={display}
              showMenu={false}
              visibleCount={visibleCount}
              totalCount={selectedTotal}
            />
            <ChevronDown />
          </Button>
        }
      />
    </div>
  );
};

const DataTableListMenu = ({
  actions,
  addEmptyLabel,
  addLabel,
  addOptions,
  addSearchLabel,
  className,
  display = "list",
  force = false,
  items,
  label,
  locale = "en",
  messages,
  onAdd,
  onItemClick,
  trigger,
}: {
  actions: readonly DataTableItemAction<DataTableListItem>[];
  addEmptyLabel?: ReactNode;
  addLabel?: string;
  addOptions?: readonly DataTableListOption[] | undefined;
  addSearchLabel?: string;
  className?: string;
  display?: "list" | "icon" | undefined;
  force?: boolean;
  items: readonly (string | DataTableListItem)[];
  label?: string;
  locale?: string | undefined;
  messages?: DataTableMessageTranslations | undefined;
  onAdd?: ((item: DataTableListOption) => void) | undefined;
  onItemClick?: ((item: DataTableListItem) => void) | undefined;
  trigger?: ReactElement;
}) => {
  const entries = items.map((item) => {
    const normalized = Schema.is(Schema.String)(item) ? { label: item } : item;
    const visibleActions = actions.filter(
      (action) => action.visible?.(normalized) ?? true,
    );
    return { item: normalized, visibleActions };
  });
  const hasActions = entries.some(
    ({ visibleActions }) => visibleActions.length,
  );
  if (!force && !hasActions && !onAdd) return null;
  const labels = dataTableMessages(locale, messages);
  const resolvedLabel =
    label ?? (hasActions ? labels.actions : labels.listDetails);
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        render={
          trigger ?? (
            <Button
              aria-label={resolvedLabel}
              className={cn("size-8 shrink-0", className)}
              size="icon"
              variant="ghost"
            >
              <MoreHorizontal />
            </Button>
          )
        }
      />
      <DropdownMenuContent
        align="end"
        className="max-h-[min(18rem,var(--available-height))] w-72 max-w-[calc(100vw-2rem)]"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>{resolvedLabel}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {entries.map(({ item, visibleActions }, index) =>
            visibleActions.length ? (
              <DropdownMenuSub key={item.value ?? `${item.label}-${index}`}>
                <DropdownMenuSubTrigger>
                  <DataTableListEntry
                    item={item}
                    appearance={display === "icon" ? "detail" : "list"}
                  />
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-max">
                  {visibleActions.map((action) => (
                    <DropdownMenuItem
                      closeOnClick={action.closeOnClick}
                      disabled={action.disabled?.(item)}
                      key={action.id ?? action.name}
                      onClick={(event) => {
                        event.stopPropagation();
                        action.onClick(item);
                      }}
                      variant={action.variant ?? "default"}
                    >
                      {action.icon}
                      {action.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ) : (
              <DropdownMenuItem
                key={item.value ?? `${item.label}-${index}`}
                closeOnClick={Boolean(onItemClick)}
                onClick={(event) => {
                  event.stopPropagation();
                  onItemClick?.(item);
                }}
              >
                <DataTableListEntry
                  item={item}
                  appearance={display === "icon" ? "detail" : "list"}
                />
              </DropdownMenuItem>
            ),
          )}
          {onAdd && addOptions?.length ? (
            <>
              {entries.length ? <DropdownMenuSeparator /> : null}
              <DataTableListAddMenu
                emptyLabel={addEmptyLabel}
                label={addLabel ?? labels.addItem}
                locale={locale}
                messages={messages}
                onAdd={onAdd}
                options={addOptions}
                searchLabel={addSearchLabel ?? labels.filter}
                display={display}
              />
            </>
          ) : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const DataTableListAddMenu = ({
  emptyLabel,
  display,
  label,
  locale = "en",
  messages,
  onAdd,
  options,
  searchLabel,
}: {
  emptyLabel?: ReactNode;
  display: "list" | "icon";
  label: string;
  locale?: string | undefined;
  messages?: DataTableMessageTranslations | undefined;
  onAdd: (item: DataTableListOption) => void;
  options: readonly DataTableListOption[];
  searchLabel: string;
}) => {
  const [search, setSearch] = useState("");
  const focusSearch = useCallback((input: HTMLInputElement | null) => {
    input?.focus({ preventScroll: true });
  }, []);
  const labels = dataTableMessages(locale, messages);
  const normalizedSearch = search.trim().toLocaleLowerCase(locale);
  const filtered = normalizedSearch
    ? options.filter((item) =>
        item.label.toLocaleLowerCase(locale).includes(normalizedSearch),
      )
    : options;
  return (
    <DropdownMenuSub
      onOpenChange={(open) => {
        if (!open) setSearch("");
      }}
    >
      <DropdownMenuSubTrigger>
        <Plus />
        {label}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-64">
        <div className="relative p-1">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            aria-label={searchLabel}
            className="h-8 pl-8"
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Escape") event.stopPropagation();
            }}
            placeholder={labels.filter}
            ref={focusSearch}
            value={search}
          />
        </div>
        <DropdownMenuSeparator />
        {filtered.length ? (
          filtered.map((item) => (
            <DropdownMenuItem
              closeOnClick={false}
              key={item.value}
              onClick={() => onAdd(item)}
            >
              <DataTableListEntry
                item={item}
                appearance={display === "icon" ? "detail" : "list"}
              />
            </DropdownMenuItem>
          ))
        ) : (
          <div className="text-muted-foreground px-2 py-1.5 text-sm">
            {emptyLabel}
          </div>
        )}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
};

const DataTableListSummaryContent = ({
  emptyLabel,
  items,
  locale,
  messages,
  totalCount = items.length,
  display = "list",
  showMenu,
  visibleCount = 3,
}: DataTableListSummaryProps & { showMenu: boolean }) => {
  const normalized = items.map((item) =>
    Schema.is(Schema.String)(item) ? { label: item } : item,
  );
  if (!normalized.length)
    return <span className="text-muted-foreground">{emptyLabel}</span>;
  const visible = normalized.slice(0, Math.max(0, visibleCount));
  const remaining = Math.max(totalCount - visible.length, 0);
  if (display === "icon") {
    return (
      <TooltipProvider>
        <span className="flex items-center">
          {visible.map((item, index) => (
            <DataTableListEntry
              key={item.value ?? `${item.label}-${index}`}
              item={item}
              appearance="icon"
            />
          ))}
          {remaining ? (
            <span className="bg-secondary text-secondary-foreground -ml-1 flex size-8 items-center justify-center rounded-full">
              +{remaining}
            </span>
          ) : null}
          {remaining && showMenu ? (
            <DataTableListMenu
              actions={[]}
              display={display}
              force
              items={normalized}
              locale={locale}
              messages={messages}
            />
          ) : null}
        </span>
      </TooltipProvider>
    );
  }
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-sm">
      <span className="truncate">
        {visible.map((item) => item.label).join(", ")}
        {remaining ? ` +${remaining}` : ""}
      </span>
      {remaining && showMenu ? (
        <DataTableListMenu
          actions={[]}
          display={display}
          force
          items={normalized}
          locale={locale}
          messages={messages}
        />
      ) : null}
    </span>
  );
};

export const DataTableListSummary = (props: DataTableListSummaryProps) => (
  <DataTableListSummaryContent {...props} showMenu />
);

const DataTableListEntry = ({
  item,
  appearance,
}: {
  item: DataTableListItem;
  appearance: "icon" | "detail" | "list";
}) => {
  const icon = (
    <span
      aria-hidden="true"
      className="bg-secondary text-secondary-foreground flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full"
    >
      {item.imageSrc ? (
        <img alt="" src={item.imageSrc} className="size-full object-cover" />
      ) : (
        (item.icon ?? item.label.slice(0, 2).toUpperCase())
      )}
    </span>
  );
  if (appearance === "list") {
    return (
      <span className="min-w-0 flex-1 truncate" title={item.label}>
        {item.label}
      </span>
    );
  }
  return appearance === "icon" ? (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className="-ml-1 inline-flex rounded-full"
            aria-label={item.label}
          />
        }
      >
        {icon}
      </TooltipTrigger>
      <TooltipContent>{item.label}</TooltipContent>
    </Tooltip>
  ) : (
    <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
      {icon}
      <span className="truncate">{item.label}</span>
    </span>
  );
};
