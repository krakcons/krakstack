import { Array as Arr, Predicate, Schema, Stream, Tuple } from "effect";
import { Mount, UiSchema, type Component, type View } from "effect/ui";
import { Html } from "effect/ui/html";
import { Checkbox, Menu, Menubar, Select, VirtualList } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  CheckboxIndicator,
  CheckboxRoot,
} from "@/components/effectcn/checkbox";
import { Input } from "@/components/effectcn/input";
import {
  MenuCheckboxItem,
  MenuEmpty,
  MenuInput,
  MenuItem,
  MenuPopup,
  MenuPositioner,
  MenuRadioItem,
  MenuSeparator,
  MenuSubTrigger,
} from "@/components/effectcn/menu";
import { MenubarRoot, MenubarTrigger } from "@/components/effectcn/menubar";
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue,
} from "@/components/effectcn/select";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Pagination } from "@/components/pagination/html";
import { paginationMessages } from "@/components/pagination/index";
import { TextFilterOperator } from "@/lib/query";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleAlert,
  Download,
  Ellipsis,
  EyeOff,
  FileJson,
  FileText,
  GripVertical,
  Inbox,
  LayoutGrid,
  ListFilter,
  RefreshCw,
  Rows3,
  Search,
  Settings2,
  X,
} from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  DataTableEdit as Edit,
  DataTableMessage as Message,
  dataTableBehaviours,
  dataTableOptions,
  dataTablePage,
  tableSelectedRowIds,
  canReorderTableRows,
  tableColumnWidth,
  tableColumnLimits,
  tableLayoutWidth,
  tableResizeStep,
  tableGrouping,
  partitionTableGroups,
  tableGroupKey,
  tableLoadingGroupRows,
  dateIsoValue,
  formatDateValue,
  formatNumberValue,
  htmlDataTableMessages,
  isTableBoolean,
  isTableList,
  isTableNumber,
  isTableReference,
  isTableText,
  resolveDate,
  tableFilterKind,
  tableFilterOptions,
  tableBadge,
  tableBadgeFilterOptions,
  tableFeatures,
  tableQuery,
  tableSearchValue,
  tableHasEmptyDataset,
  tableHasSearchCriteria,
  tableDataColumns,
  tableInitials,
  tablePreferences,
  tablePreferencesKey,
  readTablePreferences,
  writeTablePreferences,
  tableVirtualization,
  tableRowActions,
  updateSelectedRows,
} from "../index";
import type {
  DataTableAction,
  DataTableCellValue,
  DataTableColumn,
  DataTableRow,
  DataTableRowAction,
} from "../schema";
import {
  DataTableColumnSchema,
  DataTableHtmlStatusSchema,
  DataTablePropsSchema,
  DataTablePreferencesSchema,
  defaultDataTableListDisplay,
} from "../schema";
import {
  booleanCellControl,
  resolveTableClasses,
  tableBadgeIconClass,
  tableBadgeTones,
  tableAppliedFilterIconClass,
  tableEmptyClasses,
  tableErrorIconClass,
  tableActionSlotClass,
  tableLoadingClasses,
  tableLoadingColumnShape,
  tableLoadingLayout,
  tableLoadingParts,
  type TableLoadingShape,
  tableFooterClass,
  tableListEntryClasses,
  tableResultsFooterClass,
  tableSearchClearClass,
  tableSurfaceContext,
} from "../classes";

export { DataTableEdit, DataTableEvents } from "../index";
export type {
  DataTableAction,
  DataTableCellValue,
  DataTableColumn,
  DataTablePublicState,
  DataTableRow,
  DataTableSort,
  DataTableBadgeOptions,
} from "../schema";

const keyOf = (...parts: string[]) => JSON.stringify(parts);
const cellClass = "px-3 py-2 align-middle";
const badgeVariants = {
  ...tableBadgeTones,
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  outline: "border-border text-foreground",
  destructive: "bg-destructive/10 text-destructive dark:bg-destructive/20",
};
const badgeClass =
  "inline-flex items-center gap-1 rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap";
const isTextFilterOperator = Schema.is(TextFilterOperator);
const RowDrag = "application/x-krakstack-table-row";
type VirtualTableParts = Component.Headless.Parts<typeof VirtualList>;
type GroupDropTarget = { fieldId: string; groupId: string };
const PersistPreferences = Mount.makeStream(
  "DataTable/PersistPreferences",
  {
    args: {
      columns: Schema.Array(Schema.String),
      gallery: Schema.Boolean,
      preferences: Schema.NullOr(DataTablePreferencesSchema),
    },
  },
  (element: HTMLElement, initial, changes) =>
    Stream.make(initial).pipe(
      Stream.concat(changes),
      Stream.map(({ columns, gallery, preferences }) => {
        const host = element.ownerDocument.defaultView;
        const storageKey = tablePreferencesKey(
          host?.location.pathname ?? "/",
          columns,
          gallery,
        );
        if (preferences) {
          writeTablePreferences(storageKey, preferences, host);
          return undefined;
        }
        return Message.PreferencesLoaded({
          preferences: readTablePreferences(storageKey, host),
        });
      }),
      Stream.filter((message) => message !== undefined),
    ),
);

const FilterSelectMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Picked: { value: Schema.String },
});
const FilterSelectEvent = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
});
const FilterSelect = Html.component({
  name: "DataTableFilterSelect",
  props: Schema.Struct({
    label: Schema.String,
    value: Schema.String,
    items: Schema.Array(
      Schema.Struct({ value: Schema.String, label: Schema.String }),
    ),
  }),
  model: Schema.Boolean,
  message: FilterSelectMessage,
  events: FilterSelectEvent,
  restore: false,
}).make({
  init: () => false,
  update: {
    OpenChanged: ($, { open }) => $.set(open),
    Picked: ($, { value }) =>
      $.set(false).emit(FilterSelectEvent.Changed({ value })),
  },
  view: (h, open) =>
    Select(h, {
      props: {
        open,
        items: h.props.items,
        value: h.props.value || null,
        placeholder: "—",
        alignItemWithTrigger: false,
      },
      onEmit: {
        RequestedOpen: () => FilterSelectMessage.OpenChanged({ open: true }),
        RequestedClose: () => FilterSelectMessage.OpenChanged({ open: false }),
        Picked: ({ value }) => {
          const item = h.props.items.find((item) => item.value === value);
          return item && FilterSelectMessage.Picked({ value: item.value });
        },
        Settled: () => undefined,
      },
      view: (select) =>
        h.div.class("grid gap-1").children(
          SelectLabel(h, select, { class: "mb-0" }).children(h.props.label),
          SelectTrigger(h, select, {
            class: "w-full min-w-0",
          }).children(SelectValue(h, select), SelectIcon(h, select)),
          SelectPositioner(h, select).children(
            SelectPopup(h, select, { size: "sm" }).children(
              SelectList(h, select).children(
                h.props.items.map(({ value, label }) =>
                  SelectItem(h, select, { value }).children(
                    SelectItemText(h, select).children(label),
                    SelectItemIndicator(h, select, { value }),
                  ),
                ),
              ),
            ),
          ),
        ),
    }),
});

export interface DataTableCellRendererContext {
  readonly column: DataTableColumn;
  readonly row: DataTableRow;
  readonly value: DataTableCellValue | undefined;
}

/** Overrides a cell's presentation without changing the value used for table operations. */
export type DataTableCellRenderer = <Msg>(
  h: Html.H<Msg>,
  context: DataTableCellRendererContext,
) => View.Input<Msg>;

const CellRenderer = Schema.declare<DataTableCellRenderer>(
  (value): value is DataTableCellRenderer => Predicate.isFunction(value),
).annotate({ identifier: "DataTableHtmlCellRenderer" });

const HtmlColumn = DataTableColumnSchema.mapMembers(
  Tuple.map(Schema.fieldsAssign({ cellRenderer: Schema.optionalKey(CellRenderer) })),
).annotate({ identifier: "DataTableHtmlColumn" });

export type DataTableHtmlColumn = typeof HtmlColumn.Type;

const htmlProps = DataTablePropsSchema.mapFields((fields) => ({
  ...fields,
  columnDefs: Schema.Array(HtmlColumn),
  status: Schema.optionalKey(DataTableHtmlStatusSchema),
})).annotate({ identifier: "DataTableHtmlProps" });

export type DataTableProps = typeof htmlProps.Type;

export const DataTable = Html.component({
  ...dataTableOptions,
  props: htmlProps,
  slots: ["emptyContent"],
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...dataTableBehaviours,
  view: (h, model) => {
    const tableClasses = resolveTableClasses(h.props.classes);
    const props = h.props;
    const locale = props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = htmlDataTableMessages(locale, props.messages);
    const query = tableQuery(props, model);
    const searchValue = tableSearchValue(model.searchDraft, query.globalFilter);
    const features = tableFeatures(props);
    const columns = props.columnDefs.filter(
      ({ id }) => model.columnVisibility[id] !== false,
    );
    const dataColumns = tableDataColumns(props.columnDefs);
    const sortableColumns = dataColumns.filter(
      ({ sortable }) => sortable !== false,
    );
    const hideableColumns = props.columnDefs.filter(
      ({ hideable }) => hideable !== false,
    );
    const sort = query.sort ?? [];
    const selection = props.selection;
    const selected = new Set(tableSelectedRowIds(props, model));
    const selectedCount = selected.size;
    const {
      rows,
      page,
      pageSize,
      pageSizes,
      pageCount,
      totalRows,
      paginationVisible,
    } = dataTablePage(props, model, locale);
    const grouping = tableGrouping(props, model);
    const hasSearchCriteria = tableHasSearchCriteria(query);
    const emptyResults =
      rows.length === 0 && (grouping.length === 0 || hasSearchCriteria);
    const gallery = model.view === "gallery" && features.gallery;
    const reorder = canReorderTableRows(props, model);
    const draggable = reorder || grouping.some(({ movable }) => movable);
    const dropOnRow = (rowId: string, group?: GroupDropTarget) =>
      group
        ? Message.GroupDropped(group)
        : reorder
          ? Message.DragDropped({ targetId: rowId })
          : undefined;
    const rowActions =
      features.rowActions ||
      reorder ||
      props.rowData.some(({ actions }) => actions?.length);
    const columnCount =
      columns.length +
      Number(!!selection) +
      Number(rowActions) +
      Number(draggable);
    const span = Math.max(1, columnCount);
    const skeletonCell = (
      key: string,
      shape: TableLoadingShape,
      centered = false,
      offset = 0,
    ) =>
      h.td
        .key(key)
        .class("px-2")
        .children(
          h.span
            .class(
              cn(
                tableLoadingClasses.parts,
                tableLoadingLayout(shape),
                centered && "justify-center",
              ),
            )
            .children(
              tableLoadingParts(shape, offset).map((part, index) =>
                h.span
                  .key(String(index))
                  .class(cn(tableLoadingClasses.shape, part)),
              ),
            ),
        );
    const skeletonAction = () =>
      h.span
        .class(tableActionSlotClass)
        .attr("aria-hidden", "true")
        .children(
          Ellipsis(h, { size: 16, className: tableLoadingClasses.actionIcon }),
        );
    const status = props.status;
    const busy = status?.loading === true && status.error === undefined;
    const virtualization = features.virtualization;
    const fillHeight =
      virtualization &&
      virtualization !== true &&
      virtualization.scroll === "internal";
    const virtual = tableVirtualization(
      rows.length,
      virtualization,
      !grouping.length &&
        !gallery &&
        !features.reordering &&
        status?.error === undefined &&
        rows.length > 0,
    );
    const ids = rows
      .filter(({ selectable }) => selectable !== false)
      .map(({ id }) => id);
    const selectedHere = ids.filter((id) => selected.has(id)).length;
    const updating = busy && rows.length > 0;
    const emptyDataset = tableHasEmptyDataset(props.rowData.length, query);
    const EmptyIcon = hasSearchCriteria
      ? Search
      : status?.emptyIcon === undefined
        ? Inbox
        : status.emptyIcon;
    const emptyDescription = hasSearchCriteria
      ? copy.noMatchesDescription
      : (status?.emptyDescription ?? copy.emptyDescription);
    const empty = () =>
      emptyDataset || hasSearchCriteria
        ? h.div.class(tableEmptyClasses.root).children(
            EmptyIcon &&
              h.div
                .class(tableEmptyClasses.icon)
                .attr("aria-hidden", "true")
                .children(EmptyIcon(h, { size: 20 })),
            h.div
              .attr("role", "status")
              .children(
                h.p
                  .class(tableEmptyClasses.title)
                  .children(status?.empty ?? copy.empty),
                emptyDescription &&
                  h.p
                    .class(tableEmptyClasses.description)
                    .children(emptyDescription),
              ),
            emptyDataset && status?.showEmptyContent && h.slots.emptyContent,
            features.filtering &&
              activeFilters.length > 0 &&
              Button(h, {
                size: "sm",
                variant: "outline",
                onPress: Message.FiltersCleared(),
              }).children(copy.filtersClear),
          )
        : h.p.attr("role", "status").children(status?.empty ?? copy.empty);
    const errorState = (message: string) =>
      h.div.class(tableEmptyClasses.root).children(
        h.div
          .class(tableErrorIconClass)
          .attr("aria-hidden", "true")
          .children(CircleAlert(h, { size: 20 })),
        h.div
          .attr("role", "alert")
          .children(
            h.p.class(tableEmptyClasses.title).children(copy.errorTitle),
            h.p.class(tableEmptyClasses.description).children(message),
          ),
        features.refresh &&
          Button(h, {
            size: "sm",
            variant: "outline",
            onPress: Message.RefreshRequested(),
          }).children(RefreshCw(h, { size: 16 }), copy.retry),
      );
    const blocked =
      status?.error !== undefined ||
      (status?.loading === true && rows.length === 0);
    const widths = columns.map((column) =>
      tableColumnWidth(column, model.columnSizing),
    );
    const layoutWidth = tableLayoutWidth(
      widths,
      Number(!!selection) + Number(rowActions) + Number(draggable),
    );
    const icons = {
      asc: ArrowUp,
      desc: ArrowDown,
      clear: X,
      filter: ListFilter,
      hide: EyeOff,
      sort: ChevronsUpDown,
      columns: Settings2,
      table: Rows3,
      gallery: LayoutGrid,
      export: Download,
      csv: FileText,
      json: FileJson,
    };
    type MenuIcon = keyof typeof icons;
    type MenuAction = DataTableAction & {
      icon?: MenuIcon;
      rowIcon?: DataTableRowAction["icon"];
    };
    const listAvatar = (label: string, imageSrc?: string) =>
      h.span
        .attr("aria-hidden", "true")
        .class(tableListEntryClasses.avatar)
        .children(
          imageSrc && !model.failedImages.includes(imageSrc)
            ? h.img
                .class(tableListEntryClasses.image)
                .attrs({ src: imageSrc, alt: "", loading: "lazy" })
                .on("error", Message.ReferenceImageFailed({ src: imageSrc }))
            : tableInitials(label),
        );
    const indicator = (icon?: MenuIcon) =>
      icon ? icons[icon](h, { size: 16, className: "shrink-0" }) : undefined;
    type SubmenuItem = MenuAction & {
      message: typeof Message.Type;
      keepOpen?: boolean;
      checked?: boolean;
      radio?: boolean;
      separatorBefore?: boolean;
    };
    const menu = (
      key: string,
      label: string,
      accessibleLabel: string,
      items: readonly (MenuAction & {
        message?: typeof Message.Type;
        checked?: boolean;
        radio?: boolean;
        childSearch?: boolean;
        separatorBefore?: boolean;
        children?: readonly SubmenuItem[];
        filterEditor?: () => View.Input<typeof Message.Type>;
        filterColumnId?: string;
        filterApplied?: boolean;
        detail?: View.Content<typeof Message.Type>;
        keepOpen?: boolean;
      })[],
      inBar = false,
      searchLabel?: string,
      pending = false,
      presentation?:
        | { filtered: number; sort?: "asc" | "desc" | undefined }
        | { selectedCount: number }
        | { relationship: View.Content<typeof Message.Type> }
        | { toolbarIcon: MenuIcon; filterCount?: number }
        | "actions",
    ) =>
      Menu(h, {
        key,
        props: {
          disabled: pending,
          open: model.menu === key,
          query: searchLabel
            ? model.menu === key
              ? model.menuQuery
              : ""
            : undefined,
          filter: searchLabel ? "contains" : undefined,
          items: items.map(({ id, name, disabled, checked }) => ({
            value: id,
            label: name,
            disabled,
            checked,
          })),
          modal: false,
          align:
            presentation === "actions" ||
            (presentation && "selectedCount" in presentation)
              ? "end"
              : "start",
          sideOffset: 4,
          locale,
        },
        onEmit: {
          RequestedOpen: () => Message.MenuOpened({ key }),
          RequestedClose: () => Message.MenuClosed({ key }),
          Picked: ({ value }) =>
            items.find(({ id, disabled }) => id === value && !disabled)
              ?.message,
          Highlighted: () => undefined,
          RequestedQuery: ({ query }) =>
            searchLabel ? Message.MenuQueryChanged({ key, query }) : undefined,
          Settled: () => undefined,
        },
        view: (menu) => {
          const relationship =
            presentation &&
            presentation !== "actions" &&
            "relationship" in presentation;
          const showTitle =
            inBar ||
            relationship ||
            presentation === "actions" ||
            (presentation && "selectedCount" in presentation);
          return h.div
            .attr(
              "data-slot",
              relationship ? "data-table-list-cell" : undefined,
            )
            .class(relationship ? tableClasses.relationshipCell : "")
            .children(
              (inBar
                ? MenubarTrigger(h, menu, {
                    class:
                      presentation &&
                      presentation !== "actions" &&
                      "selectedCount" in presentation
                        ? cn(
                            tableClasses.selectedTrigger,
                            "data-[popup-open]:bg-primary/90 data-[popup-open]:text-primary-foreground",
                          )
                        : undefined,
                  }).attr("aria-label", accessibleLabel)
                : menu.trigger({
                    element: h.button
                      .class(
                        cn(
                          buttonVariants({
                            variant: "ghost",
                            size: presentation === "actions" ? "icon" : "sm",
                          }),
                          presentation === "actions" &&
                            tableClasses.actionTrigger,
                          presentation &&
                            presentation !== "actions" &&
                            "filtered" in presentation &&
                            tableClasses.headerTrigger,
                          presentation &&
                            presentation !== "actions" &&
                            "relationship" in presentation &&
                            tableClasses.relationshipTrigger,
                        ),
                      )
                      .attr("aria-label", accessibleLabel),
                  })
              )
                .attr("aria-busy", pending ? "true" : undefined)
                .attr(
                  "aria-description",
                  presentation &&
                    presentation !== "actions" &&
                    "toolbarIcon" in presentation &&
                    presentation.filterCount
                    ? `${copy.filters}: ${presentation.filterCount}`
                    : presentation &&
                        presentation !== "actions" &&
                        "filtered" in presentation &&
                        presentation.filtered
                      ? `${copy.filters}: ${presentation.filtered}`
                      : undefined,
                )
                .children(
                  presentation === "actions"
                    ? Ellipsis(h, { size: 16 })
                    : presentation && "selectedCount" in presentation
                      ? [
                          copy.selected,
                          h.span
                            .class(tableClasses.count)
                            .children(String(presentation.selectedCount)),
                          ChevronDown(h, { size: 16 }),
                        ]
                      : presentation && "relationship" in presentation
                        ? [
                            presentation.relationship,
                            ChevronDown(h, { size: 16, className: "shrink-0" }),
                          ]
                        : presentation && "toolbarIcon" in presentation
                          ? [
                              indicator(presentation.toolbarIcon),
                              label,
                              !!presentation.filterCount &&
                                h.span
                                  .attr("data-slot", "badge")
                                  .class(tableClasses.count)
                                  .children(String(presentation.filterCount)),
                            ]
                          : presentation
                            ? [
                                h.span.class("truncate").children(label),
                                presentation.filtered > 0 &&
                                  indicator("filter"),
                                indicator(presentation.sort),
                              ]
                            : label,
                ),
              MenuPositioner(h, menu).children(
                MenuPopup(h, menu, {
                  class:
                    presentation === "actions" ||
                    (presentation && "selectedCount" in presentation)
                      ? "w-max min-w-36"
                      : presentation && "filtered" in presentation
                        ? "w-48 min-w-0"
                        : undefined,
                }).children(
                  showTitle &&
                    h.div
                      .class(
                        "px-2 py-1.5 text-xs font-medium text-muted-foreground",
                      )
                      .children(label),
                  showTitle && MenuSeparator(h, menu),
                  searchLabel &&
                    MenuInput(h, menu, { placeholder: searchLabel }),
                  searchLabel && MenuEmpty(h, menu)?.children(copy.empty),
                  menu.list(h.div.class("outline-none")).children(
                    items.map(
                      ({
                        id,
                        name,
                        variant,
                        checked,
                        radio,
                        children,
                        filterEditor,
                        filterColumnId,
                        filterApplied,
                        childSearch,
                        icon,
                        rowIcon,
                        separatorBefore,
                        detail,
                        keepOpen,
                      }) => {
                        if (children || filterEditor) {
                          const subitems = children ?? [];
                          const subkey = keyOf(key, id);
                          return Menu(h, {
                            key: subkey,
                            props: {
                              parentItem: id,
                              query: childSearch ? model.menuQuery : undefined,
                              filter: childSearch ? "contains" : undefined,
                              open:
                                model.menu === key && model.submenu === subkey,
                              items: subitems.map(
                                ({ id, name, disabled, checked }) => ({
                                  value: id,
                                  label: name,
                                  disabled,
                                  checked,
                                }),
                              ),
                              locale,
                            },
                            onEmit: {
                              RequestedOpen: () =>
                                Message.SubmenuOpened({
                                  key: subkey,
                                  ...(filterEditor
                                    ? { filterColumnId: filterColumnId ?? id }
                                    : {}),
                                }),
                              RequestedClose: () =>
                                Message.SubmenuClosed({ key: subkey }),
                              Picked: ({ value }) =>
                                subitems.find(
                                  ({ id, disabled }) =>
                                    id === value && !disabled,
                                )?.message,
                              Highlighted: () => undefined,
                              RequestedQuery: ({ query }) =>
                                childSearch
                                  ? Message.MenuQueryChanged({ key, query })
                                  : undefined,
                              Settled: () => undefined,
                            },
                            view: (submenu) =>
                              h.div.children(
                                separatorBefore && MenuSeparator(h, menu),
                                MenuSubTrigger(h, menu, submenu, {
                                  value: id,
                                  class: relationship
                                    ? tableListEntryClasses.menuItem
                                    : undefined,
                                })
                                  .attr(
                                    "aria-description",
                                    filterApplied
                                      ? copy.filterApplied
                                      : undefined,
                                  )
                                  .children(
                                    !filterApplied && indicator(icon),
                                    filterApplied
                                      ? h.span
                                          .class("min-w-0 flex-1 truncate")
                                          .children(detail ?? name)
                                      : (detail ?? name),
                                    filterApplied &&
                                      ListFilter(h, {
                                        size: 16,
                                        className: tableAppliedFilterIconClass,
                                      }),
                                  ),
                                MenuPositioner(h, submenu).children(
                                  MenuPopup(h, submenu).children(
                                    childSearch &&
                                      MenuInput(h, submenu, {
                                        placeholder: copy.addItem,
                                      }),
                                    childSearch &&
                                      MenuEmpty(h, submenu)?.children(
                                        copy.empty,
                                      ),
                                    filterEditor &&
                                      model.submenu === subkey &&
                                      filterEditor(),
                                    submenu.list(h.div).children(
                                      subitems.map(
                                        ({
                                          id,
                                          name,
                                          variant,
                                          keepOpen,
                                          icon,
                                          rowIcon,
                                          checked,
                                          radio,
                                          separatorBefore,
                                        }) => {
                                          const options = {
                                            value: id,
                                            closeOnClick: keepOpen
                                              ? false
                                              : undefined,
                                          };
                                          const part = radio
                                            ? MenuRadioItem(h, submenu, options)
                                            : checked !== undefined
                                              ? MenuCheckboxItem(
                                                  h,
                                                  submenu,
                                                  options,
                                                )
                                              : MenuItem(h, submenu, {
                                                  ...options,
                                                  variant,
                                                  class: relationship
                                                    ? tableListEntryClasses.menuItem
                                                    : undefined,
                                                });
                                          const content = part.children(
                                            rowIcon?.(h, {
                                              size: 16,
                                              className: "shrink-0",
                                            }),
                                            indicator(icon),
                                            name,
                                          );
                                          return separatorBefore
                                            ? h.div.children(
                                                MenuSeparator(h, submenu),
                                                content,
                                              )
                                            : content;
                                        },
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                          });
                        }
                        const element = h.div.class(
                          cn(
                            "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground relative flex min-h-[30px] cursor-default items-center gap-2 rounded-sm px-2 whitespace-nowrap outline-none select-none data-[disabled]:opacity-45",
                            variant === "destructive" &&
                              "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive",
                            relationship && tableListEntryClasses.menuItem,
                          ),
                        );
                        const part = radio
                          ? menu.radioItem({ element, value: id })
                          : checked !== undefined
                            ? menu.checkboxItem({
                                element,
                                value: id,
                                closeOnClick: false,
                              })
                            : menu.item({
                                element,
                                value: id,
                                closeOnClick: !searchLabel && !keepOpen,
                              });
                        const content = part.children(
                          rowIcon?.(h, { size: 16, className: "shrink-0" }),
                          checked !== undefined &&
                            h.span
                              .attr("aria-hidden", "true")
                              .class("w-3")
                              .children(checked ? "✓" : ""),
                          indicator(icon),
                          detail ??
                            (relationship
                              ? h.span
                                  .class("min-w-0 truncate")
                                  .attr("title", name)
                                  .children(name)
                              : name),
                        );
                        return separatorBefore
                          ? h.div.children(MenuSeparator(h, menu), content)
                          : content;
                      },
                    ),
                  ),
                ),
              ),
            );
        },
      });
    const check = (
      key: string,
      label: string,
      checked: boolean,
      onToggle: (checked: boolean) => typeof Message.Type,
      options?: {
        readonly disabled?: boolean;
        readonly indeterminate?: boolean;
        readonly readOnly?: boolean;
      },
      inCell = false,
    ) =>
      Checkbox(h, {
        key,
        props: { checked, ...options },
        onEmit: { Toggled: ({ checked }) => onToggle(checked) },
        view: (checkbox) =>
          h.span.class("grid size-4 shrink-0 place-items-center").children(
            CheckboxRoot(h, checkbox, {
              class: inCell ? "focus-visible:outline-none" : undefined,
            })
              .attr("aria-label", label)
              .children(
                CheckboxIndicator(h, checkbox, {
                  class: "pointer-events-none",
                }),
              ),
          ),
      });
    const filterColumns = dataColumns.filter(
      ({ filterable }) => filterable !== false,
    );
    const draft = model.filterDraft;
    const filterColumn =
      draft && filterColumns.find(({ id }) => id === draft.id);
    const filterKind = filterColumn && tableFilterKind(filterColumn);
    const activeFilters = (query.filters ?? []).filter((filter) =>
      filterColumns.some(
        (column) =>
          column.id === filter.id && tableFilterKind(column) === filter.kind,
      ),
    );
    const selectFilter = (
      label: string,
      value: string,
      options: readonly { value: string; label: string }[],
      change: (value: string) => typeof Message.Type | undefined,
    ) =>
      FilterSelect(h, {
        props: { label, value, items: options },
        onEmit: { Changed: ({ value }) => change(value) },
      });
    const filterInput = (
      label: string,
      field: "primary" | "secondary",
      value: string,
      type: "text" | "number" | "date" = "text",
    ) =>
      h.label.class("grid gap-1 text-sm").children(
        label,
        // Claim key events so menu typeahead doesn't cancel native editing.
        Input(h, {
          element:
            type === "number"
              ? h.input.attrs({ type: "number", step: "any" })
              : h.input.attr("type", type),
          props: { value },
          onUpdate: ({ value }) => Message.FilterInputChanged({ field, value }),
        }).on("keydown", () => undefined),
      );
    const filterPanel = () =>
      h.div.class("grid w-64 max-w-[80vw] gap-2 p-2").children(
        draft &&
          filterColumn &&
          h.div
            .key(filterColumn.id)
            .class("grid gap-2")
            .children(
              filterKind === "text" && [
                selectFilter(
                  copy.filterOperator,
                  draft.operator,
                  [
                    { value: "contains", label: copy.filterContains },
                    { value: "equals", label: copy.filterEquals },
                    { value: "startsWith", label: copy.filterStartsWith },
                    { value: "endsWith", label: copy.filterEndsWith },
                  ],
                  (operator) =>
                    isTextFilterOperator(operator)
                      ? Message.FilterOperatorChanged({ operator })
                      : undefined,
                ),
                filterInput(copy.filterValue, "primary", draft.primary),
              ],
              filterKind === "number" && [
                filterInput(copy.filterMin, "primary", draft.primary, "number"),
                filterInput(
                  copy.filterMax,
                  "secondary",
                  draft.secondary,
                  "number",
                ),
              ],
              filterKind === "date" && [
                filterInput(copy.filterFrom, "primary", draft.primary, "date"),
                filterInput(
                  copy.filterTo,
                  "secondary",
                  draft.secondary,
                  "date",
                ),
              ],
              model.invalidFilter &&
                h.p
                  .attr("role", "alert")
                  .class("text-destructive text-sm")
                  .children(copy.filterInvalid),
              h.div.class("flex flex-wrap gap-2").children(
                Button(h, {
                  size: "sm",
                  onPress: Message.FilterApplied(),
                }).children(copy.filterApply),
                Button(h, {
                  size: "sm",
                  variant: "outline",
                  onPress: Message.FilterCleared(),
                }).children(copy.filterClear),
              ),
            ),
      );
    const filterSubmenu = (column: DataTableColumn) => {
      const { id } = column;
      const current = activeFilters.find((filter) => filter.id === id);
      let children: SubmenuItem[];
      if (column.type === "boolean") {
        children = [true, false].map((value) => ({
          id: String(value),
          name: value
            ? (column.typeOptions?.trueLabel ?? copy.filterTrue)
            : (column.typeOptions?.falseLabel ?? copy.filterFalse),
          radio: true,
          checked: current?.kind === "boolean" && current.value === value,
          keepOpen: true,
          message: Message.ColumnFilterChanged({
            id,
            filter: { id, kind: "boolean", value },
          }),
        }));
      } else if (
        column.type === "list" ||
        (column.type === "text" && column.display === "badge")
      ) {
        const selected: readonly string[] =
          current?.kind === "values" ? current.values : [];
        const options =
          column.type === "text"
            ? tableBadgeFilterOptions(
                props.rowData.map((row) => row.cells[id]),
                column.typeOptions,
              )
            : (column.filterOptions ??
              tableFilterOptions(props.rowData, id, locale));
        children = options.map(({ value, label }) => {
          const checked = selected.includes(value);
          const values = updateSelectedRows(selected, [value], !checked);
          return {
            id: keyOf("option", value),
            name: label,
            checked,
            keepOpen: true,
            message: Message.ColumnFilterChanged({
              id,
              filter: Arr.isArrayNonEmpty(values)
                ? { id, kind: "values", values }
                : null,
            }),
          };
        });
      } else {
        return {
          filterColumnId: id,
          filterEditor: filterPanel,
          filterApplied: current !== undefined,
        };
      }
      children.push({
        id: "clear",
        name: copy.filterClear,
        keepOpen: true,
        separatorBefore: children.length > 0,
        message: Message.ColumnFilterChanged({ id, filter: null }),
      });
      return { children, filterApplied: current !== undefined };
    };
    const renderCustomCell = (column: DataTableHtmlColumn, row: DataTableRow) =>
      column.cellRenderer?.(h, { column, row, value: row.cells[column.id] });
    const cell = (column: DataTableColumn, row: DataTableRow) => {
      const value = row.cells[column.id];
      const empty = column.emptyLabel ?? "—";
      const disabled = row.disabledColumnIds?.includes(column.id);
      const edit = (edit: typeof Edit.Type) =>
        Message.CellEditRequested({ rowId: row.id, columnId: column.id, edit });
      switch (column.type) {
        case "text": {
          if (column.display !== "badge")
            return isTableText(value) ? value : empty;
          const badge = tableBadge(value, column.typeOptions);
          return badge
            ? h.span
                .class(cn(badgeClass, badgeVariants[badge.variant]))
                .children(
                  badge.option?.icon &&
                    h.span
                      .attr("aria-hidden", "true")
                      .class(tableBadgeIconClass)
                      .children(badge.option.icon(h, { size: 12 })),
                  badge.label,
                )
            : empty;
        }
        case "number":
          return isTableNumber(value)
            ? formatNumberValue(value, column.typeOptions, locale)
            : empty;
        case "date":
        case "dateTime": {
          const date = resolveDate(value, column.type);
          return date
            ? h.time
                .attr("datetime", dateIsoValue(date))
                .children(formatDateValue(date, column, locale))
            : empty;
        }
        case "boolean":
          return isTableBoolean(value)
            ? h.label
                .attr("data-slot", "data-table-boolean-cell")
                .class(
                  cn(
                    booleanCellControl,
                    column.editable &&
                      !disabled &&
                      "hover:bg-muted/50 cursor-pointer",
                  ),
                )
                .children(
                  check(
                    keyOf("edit", row.id, column.id),
                    `${column.headerName}: ${row.label}`,
                    value,
                    (value) => edit(Edit.SetBoolean({ value })),
                    { readOnly: !column.editable || disabled },
                    true,
                  ),
                )
            : empty;
        case "reference": {
          if (!isTableReference(value)) return empty;
          const image =
            value.imageSrc && !model.failedImages.includes(value.imageSrc)
              ? value.imageSrc
              : undefined;
          const fallbackIcons = column.typeOptions?.fallbackIcons;
          const fallbackIcon =
            fallbackIcons && Object.hasOwn(fallbackIcons, row.id)
              ? fallbackIcons[row.id]
              : undefined;
          return h.div.class(tableClasses.reference).children(
            column.typeOptions?.imageVariant !== "none" &&
              h.span
                .class(
                  cn(
                    tableClasses.referenceAvatar,
                    column.typeOptions?.imageVariant === "square"
                      ? "rounded-md"
                      : "rounded-full",
                    column.typeOptions?.appearance === "resource" &&
                      (image
                        ? "bg-background border"
                        : "bg-primary text-primary-foreground"),
                  ),
                )
                .children(
                  (!image || !fallbackIcon) &&
                    h.span
                      .attr("aria-hidden", "true")
                      .children(
                        fallbackIcon?.(h, { size: 16 }) ??
                          tableInitials(value.label),
                      ),
                  image &&
                    h.img
                      .attrs({
                        src: image,
                        alt: "",
                        loading: "lazy",
                      })
                      .class("absolute inset-0 size-full object-cover")
                      .on(
                        "error",
                        Message.ReferenceImageFailed({ src: image }),
                      ),
                ),
            h.div
              .class(tableClasses.referenceText)
              .children(
                h.span
                  .class(tableClasses.referenceName)
                  .attr("title", value.label)
                  .children(value.label),
                value.description &&
                  h.span
                    .class(tableClasses.referenceDescription)
                    .children(value.description),
              ),
          );
        }
        case "list": {
          const current: readonly {
            value: string;
            label: string;
            imageSrc?: string;
          }[] = isTableList(value) ? value : [];
          const display = column.display ?? defaultDataTableListDisplay;
          const visible = current.slice(0, column.visibleCount ?? 3);
          const overflow = current.length - visible.length;
          const badgeSummary = () =>
            h.span
              .class("inline-flex min-w-0 flex-wrap items-center gap-1")
              .children(
                visible.map(({ value, label }) => {
                  const badge = tableBadge(value, column.typeOptions);
                  const icon = badge?.option?.icon;
                  return h.span
                    .key(value)
                    .class(
                      cn(
                        badgeClass,
                        badgeVariants[badge?.variant ?? "secondary"],
                      ),
                    )
                    .children(
                      icon &&
                        h.span
                          .attr("aria-hidden", "true")
                           .class(tableBadgeIconClass)
                           .children(icon(h, { size: 12 })),
                      badge?.option?.label ?? label,
                    );
                }),
                overflow > 0 &&
                  h.span
                    .class(cn(badgeClass, badgeVariants.secondary))
                    .children(`+${overflow}`),
              );
          if (
            column.manageLabel &&
            !disabled &&
            (column.options || column.allowRemove)
          ) {
            const used = new Set(current.map(({ value }) => value));
            const available = (column.options ?? []).filter(
              ({ value }) => !used.has(value),
            );
            const items = current.map(({ value, label }) => ({
              id: keyOf("member", value),
              name: label,
              disabled: !column.allowRemove,
              ...(column.allowRemove
                ? {
                    children: [
                      {
                        id: "remove",
                        name: copy.removeItem,
                        keepOpen: true,
                        message: edit(Edit.RemoveItem({ itemId: value })),
                      },
                    ],
                  }
                : {}),
            }));
            return h.div.class("min-w-0").children(
              menu(
                keyOf("manage", row.id, column.id),
                column.manageLabel,
                `${column.manageLabel}: ${row.label}`,
                [
                  ...items,
                  ...(available.length
                    ? [
                        {
                          id: "add",
                          name: copy.addItem,
                          childSearch: true,
                          separatorBefore: items.length > 0,
                          children: available.map(({ value, label }) => ({
                            id: value,
                            name: label,
                            keepOpen: true,
                            message: edit(Edit.AddItem({ itemId: value })),
                          })),
                        },
                      ]
                    : []),
                ],
                false,
                undefined,
                false,
                {
                  relationship:
                    display === "badge" && current.length
                      ? badgeSummary()
                      : h.span.class("min-w-0 truncate").children(
                          current.length
                            ? `${current
                                .slice(0, column.visibleCount ?? 3)
                                .map(({ label }) => label)
                                .join(
                                  ", ",
                                )}${current.length > (column.visibleCount ?? 3) ? ` +${current.length - (column.visibleCount ?? 3)}` : ""}`
                            : empty,
                        ),
                },
              ),
            );
          }
          if (!column.options && !column.allowRemove) {
            const directAction =
              column.directItemAction && column.itemActions?.length === 1
                ? column.itemActions[0]
                : undefined;
            const label =
              column.actionsLabel ??
              (column.itemActions?.length ? copy.actions : copy.listDetails);
            const summary =
              display === "icon"
                ? h.span
                    .class("flex min-w-0 items-center overflow-hidden")
                    .children(
                      visible.map(({ value, label, imageSrc }) =>
                        h.span
                          .key(value)
                          .attr("title", label)
                          .class("-ml-1 first:ml-0 inline-flex")
                          .children(listAvatar(label, imageSrc)),
                      ),
                      overflow > 0 &&
                        h.span
                          .class(
                            "bg-secondary text-secondary-foreground -ml-1 flex size-8 shrink-0 items-center justify-center rounded-full",
                          )
                          .children(`+${overflow}`),
                    )
                : display === "badge"
                  ? badgeSummary()
                  : h.span
                      .class("min-w-0 truncate")
                      .children(
                        `${visible.map(({ label }) => label).join(", ")}${overflow > 0 ? ` +${overflow}` : ""}`,
                      );
            return !current.length
              ? empty
              : h.div.class("min-w-0").children(
                  menu(
                    keyOf("items", row.id, column.id),
                    label,
                    `${label}: ${row.label}`,
                    current.map(({ value, label, imageSrc }) => ({
                      id: value,
                      name: label,
                      detail:
                        display === "icon"
                          ? h.span
                              .class(tableListEntryClasses.detail)
                              .children(
                                listAvatar(label, imageSrc),
                                h.span.class("truncate").children(label),
                              )
                          : undefined,
                      ...(directAction
                        ? {
                            disabled: directAction.disabled,
                            message: Message.ItemActionRequested({
                              rowId: row.id,
                              columnId: column.id,
                              itemId: value,
                              actionId: directAction.id,
                            }),
                          }
                        : column.itemActions?.length
                          ? {
                              children: column.itemActions.map((action) => ({
                                ...action,
                                rowIcon: column.itemActionIcons?.[action.id],
                                message: Message.ItemActionRequested({
                                  rowId: row.id,
                                  columnId: column.id,
                                  itemId: value,
                                  actionId: action.id,
                                }),
                              })),
                            }
                          : { keepOpen: true }),
                    })),
                    false,
                    undefined,
                    false,
                    { relationship: summary },
                  ),
                );
          }
          const used = new Set(current.map(({ value }) => value));
          const add = (column.options ?? []).filter(
            ({ value }) => !used.has(value),
          );
          return h.div.class("grid gap-1").children(
            current.length > 0
              ? h.ul.class("flex flex-wrap gap-1").children(
                  current.map(({ value, label }) =>
                    h.li
                      .key(value)
                      .class(
                        display === "badge"
                          ? cn(badgeClass, badgeVariants.secondary)
                          : "bg-muted rounded-sm ps-2 inline-flex items-center gap-1",
                      )
                      .children(
                        label,
                        !!column.itemActions?.length &&
                          menu(
                            keyOf("item", row.id, column.id, value),
                            copy.actions,
                            `${copy.actions}: ${label} — ${row.label}`,
                            column.itemActions.map((action) => ({
                              ...action,
                              rowIcon: column.itemActionIcons?.[action.id],
                              message: Message.ItemActionRequested({
                                rowId: row.id,
                                columnId: column.id,
                                itemId: value,
                                actionId: action.id,
                              }),
                            })),
                          ),
                        column.allowRemove &&
                          !disabled &&
                          Button(h, {
                            variant: "ghost",
                            size: "sm",
                            onPress: edit(Edit.RemoveItem({ itemId: value })),
                          })
                            .attr(
                              "aria-label",
                              `${copy.removeItem}: ${label} — ${row.label}`,
                            )
                            .children("×"),
                      ),
                  ),
                )
              : empty,
            !disabled &&
              add.length > 0 &&
              menu(
                keyOf("add", row.id, column.id),
                copy.addItem,
                `${copy.addItem} ${column.headerName}: ${row.label}`,
                add.map(({ value, label }) => ({
                  id: value,
                  name: label,
                  message: edit(Edit.AddItem({ itemId: value })),
                })),
                false,
                copy.addItem,
              ),
          );
        }
      }
    };
    const dragHandle = (row: DataTableRow) =>
      draggable &&
      h.span
        .attr("aria-hidden", "true")
        .class(
          "inline-flex size-8 cursor-grab items-center justify-center text-muted-foreground",
        )
        .draggable({ [RowDrag]: row.id }, { effectAllowed: "move" })
        .on("dragstart", Message.DragStarted({ rowId: row.id }))
        .on("dragend", Message.DragEnded())
        .children(GripVertical(h, { size: 16 }));
    const rowControls = (
      row: DataTableRow,
      siblings: readonly DataTableRow[],
      key: string,
    ) => {
      const items = tableRowActions(row, siblings, reorder, copy).map(
        (item) => {
          if ("icon" in item) {
            const { icon, ...action } = item;
            return { ...action, rowIcon: icon };
          }
          return { ...item, icon: undefined };
        },
      );
      return (
        items.length > 0 &&
        menu(
          keyOf("row", key, row.id),
          copy.actions,
          `${copy.actions}: ${row.label}`,
          items,
          false,
          undefined,
          false,
          "actions",
        )
      );
    };
    const renderRow = (
      row: DataTableRow,
      siblings: readonly DataTableRow[],
      key: string,
      group?: GroupDropTarget,
    ) => {
      const primary = row.actions?.find(
        ({ id, disabled }) => id === row.primaryActionId && !disabled,
      );
      const activate = props.rowActivation
        ? Message.RowActivated({ rowId: row.id })
        : primary &&
          Message.RowActionRequested({ rowId: row.id, actionId: primary.id });
      const tr = h.tr
        .key(keyOf(key, row.id))
        .class(
          cn(
            "group/row hover:bg-muted/50 data-[selected]:bg-muted/40",
            tableClasses.row,
            props.rowActivation && "cursor-pointer",
          ),
        )
        .attr("data-table-row", row.id)
        .attr("data-selected", selected.has(row.id) ? "" : undefined);
      const rowElement =
        props.rowActivation && activate
          ? tr
              .attr("tabindex", "0")
              .on("click", activate)
              .on(
                "keydown",
                (event) =>
                  !event.repeat &&
                  !event.composing &&
                  (event.key === "Enter" || event.key === " ")
                    ? activate
                    : undefined,
                { preventDefault: true },
              )
          : tr;
      // Effect UI delivers events to the closest handler. Keep control cells
      // independent, even when the event lands on their surrounding markup.
      const ignoreActivation = () => undefined;
      const drop = dropOnRow(row.id, group);
      return (
        drop
          ? rowElement
              .dropTarget({ accepts: [RowDrag], dropEffect: "move" })
              .on("drop", drop)
          : rowElement
      ).children(
        selection &&
          h.td
            .class(tableClasses.selectionCell)
            .on("click", ignoreActivation)
            .on("keydown", ignoreActivation)
            .children(
              h.div
                .class(tableClasses.selectionCenter)
                .children(
                  check(
                    keyOf("select", key, row.id),
                    `${copy.selectRow}: ${row.label}`,
                    selected.has(row.id),
                    (checked) =>
                      Message.SelectionRequested({ rowIds: [row.id], checked }),
                    { disabled: row.selectable === false },
                  ),
                ),
            ),
        draggable &&
          h.td
            .class("w-10 ps-1")
            .on("click", ignoreActivation)
            .on("keydown", ignoreActivation)
            .children(dragHandle(row)),
        columns.map((column) => {
          const rendered = renderCustomCell(column, row);
          const td = h.td
            .key(column.id)
            .attr("data-slot", "table-cell")
            .attr("data-column-id", column.id)
            .class(
              cn(
                cellClass,
                tableClasses.cell,
                column.truncate ? "whitespace-nowrap" : "whitespace-normal",
                column.type === "list" && "p-0",
                column.type === "boolean" &&
                  "min-w-24 has-[[data-slot=data-table-boolean-cell]]:relative has-[[data-slot=data-table-boolean-cell]]:p-0",
                "has-[[data-slot=data-table-list-cell]]:relative has-[[data-slot=data-table-list-cell]]:h-16",
              ),
            );
          const content = () =>
            h.div
              .class(
                cn(tableClasses.cellContent, column.truncate && "truncate"),
              )
              .children(rendered === undefined ? cell(column, row) : rendered);
          if (
            rendered !== undefined ||
            column.type === "list" ||
            (column.type === "boolean" && isTableBoolean(row.cells[column.id]))
          ) {
            return td
              .on("click", ignoreActivation)
              .on("keydown", ignoreActivation)
              .children(content());
          }
          return (
            !props.rowActivation && activate && column.type !== "boolean"
              ? td.class("cursor-pointer").on("click", activate)
              : td
          ).children(content());
        }),
        rowActions &&
          h.td
            .on("click", ignoreActivation)
            .on("keydown", ignoreActivation)
            .class(
              cn(
                tableClasses.actionsCell,
                "group-data-[selected]/row:bg-muted",
              ),
            )
            .children(
              h.div.class(tableClasses.actionsAlign).children(
                primary &&
                  activate &&
                  Button(h, {
                    variant:
                      primary.variant === "destructive"
                        ? "destructive"
                        : "ghost",
                    size: "sm",
                    onPress: activate,
                  })
                    .attr("aria-label", `${primary.name}: ${row.label}`)
                    .children(primary.name),
                rowControls(row, siblings, key),
              ),
            ),
      );
    };
    const galleryValue = (id: string, row: DataTableRow) => {
      const column = props.columnDefs.find((column) => column.id === id);
      if (!column) return "";
      const rendered = renderCustomCell(column, row);
      return rendered === undefined ? cell(column, row) : rendered;
    };
    const renderCard = (
      row: DataTableRow,
      siblings: readonly DataTableRow[],
      key: string,
      group?: GroupDropTarget,
    ) => {
      if (!gallery) return h.div;
      const image = gallery.image && row.cells[gallery.image];
      const primary = row.actions?.find(
        ({ id, disabled }) => row.primaryActionId === id && !disabled,
      );
      const nameColumn = props.columnDefs.find((column) => column.id === gallery.name);
      const renderedName = nameColumn && renderCustomCell(nameColumn, row);
      const name = renderedName === undefined
        ? (nameColumn && cell(nameColumn, row)) || row.label
        : renderedName;
      const activate = props.rowActivation
        ? Message.RowActivated({ rowId: row.id })
        : primary &&
          Message.RowActionRequested({ rowId: row.id, actionId: primary.id });
      const card = h.article
        .key(keyOf(key, row.id))
        .class("grid content-start gap-2 rounded-lg border p-3");
      const drop = dropOnRow(row.id, group);
      return (
        drop
          ? card
              .dropTarget({ accepts: [RowDrag], dropEffect: "move" })
              .on("drop", drop)
          : card
      ).children(
        isTableText(image) &&
          h.img
            .attrs({ src: image, alt: "", loading: "lazy" })
            .class("aspect-video w-full rounded object-cover"),
        h.h3.class("font-medium").children(
          activate && renderedName === undefined
            ? Button(h, {
                variant: "ghost",
                onPress: activate,
              }).children(name)
            : name,
        ),
        gallery.description &&
          h.div
            .class("text-muted-foreground text-sm")
            .children(galleryValue(gallery.description, row)),
        h.div.class("flex flex-wrap gap-2").children(
          gallery.tags?.map((id) => {
            const column = props.columnDefs.find((column) => column.id === id);
            if (
              (column?.type === "text" || column?.type === "list") &&
              column.display === "badge"
            )
              return h.div.key(id).children(galleryValue(id, row));
            return h.span
              .key(id)
              .class("bg-muted rounded px-2 py-1 text-xs")
              .children(galleryValue(id, row));
          }),
        ),
        selection &&
          check(
            keyOf("select", key, row.id),
            `${copy.selectRow}: ${row.label}`,
            selected.has(row.id),
            (checked) =>
              Message.SelectionRequested({ rowIds: [row.id], checked }),
            { disabled: row.selectable === false },
          ),
        h.div
          .class("flex items-center justify-end gap-1")
          .children(dragHandle(row), rowControls(row, siblings, key)),
      );
    };
    const renderGroups = (
      members: readonly DataTableRow[],
      depth: number,
      parent: string,
      parentTarget?: GroupDropTarget,
    ): View.Children<typeof Message.Type> => {
      const field = grouping[depth];
      if (!field)
        return members.map((row) =>
          gallery
            ? renderCard(row, members, parent, parentTarget)
            : renderRow(row, members, parent, parentTarget),
        );
      const groups = partitionTableGroups(
        members,
        field.groups?.map(({ id }) => id) ?? [],
        (row) => row.groups?.[field.id] ?? [],
      );
      return [...groups].flatMap(([groupId, children]) => {
        const key = tableGroupKey(parent, field.id, groupId);
        const definition = field.groups?.find(({ id }) => id === groupId);
        const label = definition?.label ?? groupId;
        const open = !model.collapsedGroups[key];
        const title = h.div
          .class(
            cn(tableClasses.groupContent, !gallery && tableClasses.groupSticky),
          )
          .children(
            h.button
              .attr("type", "button")
              .class(tableClasses.groupTrigger)
              .style({ paddingInlineStart: `${depth * 20}px` })
              .on("click", Message.GroupToggled({ key }))
              .attr("aria-expanded", open ? "true" : "false")
              .attr("aria-label", label)
              .children(
                (open ? ChevronDown : ChevronRight)(h, {
                  size: 16,
                  className: "shrink-0",
                }),
                h.span.class("min-w-0 flex-1 truncate").children(label),
                h.span
                  .class(tableClasses.count)
                  .children(String(children.length)),
              ),
            !!field.actions?.length &&
              h.div.class(tableActionSlotClass).children(
                menu(
                  keyOf("group", key),
                  field.actionsLabel ?? copy.actions,
                  `${field.actionsLabel ?? copy.actions}: ${label}`,
                  field.actions.map((action) => ({
                    ...action,
                    message: Message.GroupActionRequested({
                      fieldId: field.id,
                      groupId,
                      actionId: action.id,
                    }),
                  })),
                  false,
                  undefined,
                  false,
                  "actions",
                ),
              ),
          );
        const header = gallery
          ? h.div
              .key(key)
              .class(cn("col-span-full rounded-md border", tableClasses.group))
              .children(title)
          : h.tr
              .key(key)
              .class(tableClasses.group)
              .children(
                h.td.class("p-0").attr("colspan", String(span)).children(title),
              );
        const groupTarget = field.movable
          ? { fieldId: field.id, groupId }
          : parentTarget;
        const target = groupTarget
          ? header
              .dropTarget({ accepts: [RowDrag], dropEffect: "move" })
              .on("drop", Message.GroupDropped(groupTarget))
          : header;
        const empty = definition?.empty ?? copy.empty;
        return [
          target,
          ...(open
            ? children.length
              ? renderGroups(children, depth + 1, key, groupTarget)
              : [
                  gallery
                    ? h.p
                        .key(keyOf(key, "empty"))
                        .class("col-span-full text-sm")
                        .children(empty)
                    : h.tr
                        .key(keyOf(key, "empty"))
                        .children(
                          h.td
                            .attr("colspan", String(span))
                            .class("p-3")
                            .children(empty),
                        ),
                ]
            : []),
        ];
      });
    };
    const toolbarClass = cn(tableClasses.toolbar, "mb-2");
    return h.section
      .class(
        cn(
          "min-w-0",
          tableSurfaceContext,
          fillHeight ? "flex min-h-0 flex-1 flex-col" : "grid",
          props.className,
        ),
      )
      .onMount(
        PersistPreferences({
          columns: props.columnDefs.map(({ id }) => id),
          gallery: !!features.gallery,
          preferences: tablePreferences(model),
        }),
      )
      .children(
        h.div.class(toolbarClass).children(
          features.search &&
            h.div.class(tableClasses.toolbarSearch).children(
              Search(h, {
                size: 16,
                className:
                  "text-muted-foreground pointer-events-none absolute top-1/2 start-3 -translate-y-1/2",
              }),
              Input(h, {
                class: cn("h-9 ps-9", searchValue && "pe-10"),
                element: h.input.attrs({
                  type: "text",
                  role: "searchbox",
                  inputmode: "search",
                  placeholder: copy.search,
                }),
                props: { value: searchValue },
                onUpdate: ({ value }) => Message.SearchChanged({ value }),
              }).attr("aria-label", copy.search),
              !!searchValue &&
                Button(h, {
                  class: cn(tableSearchClearClass, "active:translate-y-0"),
                  size: "icon-sm",
                  variant: "ghost",
                  onPress: Message.SearchCleared(),
                })
                  .attr("aria-label", copy.searchClear)
                  .children(X(h, { size: 16 })),
            ),
          ((features.filtering && filterColumns.length > 0) ||
            (features.sorting && sortableColumns.length > 0) ||
            (features.columnVisibility && hideableColumns.length > 0) ||
            (!blocked &&
              selectedCount > 0 &&
              !!selection?.bulkActions?.length) ||
            !!features.grouping?.fields.length ||
            !!features.gallery ||
            !!features.export) &&
            Menubar(h, {
              props: { modal: false },
              view: (bar) =>
                h.div.class(tableClasses.toolbarMenus).children(
                  MenubarRoot(h, bar, { class: tableClasses.menubar }).children(
                    !blocked &&
                      selectedCount > 0 &&
                      selection &&
                      selection.bulkActions &&
                      selection.bulkActions.length > 0 &&
                      menu(
                        keyOf("bulk"),
                        selection.bulkActionsLabel ?? copy.actions,
                        `${copy.selected} ${selectedCount}`,
                        selection.bulkActions.map((action) => ({
                          ...action,
                          message: Message.BulkActionRequested({
                            actionId: action.id,
                          }),
                        })),
                        true,
                        undefined,
                        false,
                        { selectedCount },
                      ),
                    features.filtering &&
                      filterColumns.length > 0 &&
                      menu(
                        keyOf("filters"),
                        copy.filters,
                        copy.filters,
                        [
                          ...filterColumns.map((column) => ({
                            id: column.id,
                            name: column.headerName,
                            ...filterSubmenu(column),
                          })),
                          ...(activeFilters.length > 0
                            ? [
                                {
                                  id: keyOf("clear-filters"),
                                  name: copy.filtersClear,
                                  icon: "clear" as const,
                                  separatorBefore: true,
                                  message: Message.FiltersCleared(),
                                },
                              ]
                            : []),
                        ],
                        true,
                        undefined,
                        false,
                        {
                          toolbarIcon: "filter",
                          filterCount: activeFilters.length,
                        },
                      ),
                    features.sorting &&
                      sortableColumns.length > 0 &&
                      menu(
                        keyOf("sort-toolbar"),
                        copy.sortBy,
                        copy.sortBy,
                        sortableColumns.map((column) => ({
                          id: column.id,
                          name: column.headerName,
                          children: (["asc", "desc", null] as const)
                            .filter(
                              (direction) =>
                                direction !== null ||
                                sort.some(({ id }) => id === column.id),
                            )
                            .map((direction) => ({
                              id: keyOf(column.id, direction ?? "clear"),
                              name:
                                direction === "asc"
                                  ? copy.sortAsc
                                  : direction === "desc"
                                    ? copy.sortDesc
                                    : copy.sortClear,
                              icon: direction ?? "clear",
                              separatorBefore: direction === null,
                              message: Message.SortRequested({
                                columnId: column.id,
                                direction,
                              }),
                            })),
                        })),
                        true,
                        undefined,
                        false,
                        { toolbarIcon: sort[0]?.direction ?? "sort" },
                      ),
                    features.columnVisibility &&
                      hideableColumns.length > 0 &&
                      menu(
                        keyOf("columns"),
                        copy.columns,
                        copy.columns,
                        hideableColumns.map(({ id, headerName }) => ({
                          id,
                          name: headerName,
                          checked: model.columnVisibility[id] !== false,
                          message: Message.ColumnVisibilityChanged({
                            id,
                            visible: model.columnVisibility[id] === false,
                          }),
                        })),
                        true,
                        undefined,
                        false,
                        { toolbarIcon: "columns" },
                      ),
                    features.grouping &&
                      features.grouping.fields.length > 0 &&
                      menu(
                        keyOf("group-by"),
                        copy.groupBy,
                        copy.groupBy,
                        features.grouping.fields.map(({ id, label }) => ({
                          id,
                          name: label,
                          checked: model.grouping.includes(id),
                          message: Message.GroupingToggled({ fieldId: id }),
                        })),
                        true,
                        undefined,
                        false,
                        { toolbarIcon: "table" },
                      ),
                    features.gallery &&
                      menu(
                        keyOf("view"),
                        copy.view,
                        copy.view,
                        [
                          {
                            id: "table",
                            name: copy.tableView,
                            icon: "table",
                            checked: !gallery,
                            radio: true,
                            message: Message.ViewPicked({ view: "table" }),
                          },
                          {
                            id: "gallery",
                            name: copy.galleryView,
                            icon: "gallery",
                            checked: !!gallery,
                            radio: true,
                            message: Message.ViewPicked({ view: "gallery" }),
                          },
                        ],
                        true,
                        undefined,
                        false,
                        { toolbarIcon: gallery ? "gallery" : "table" },
                      ),
                    features.export &&
                      menu(
                        keyOf("export"),
                        copy.export,
                        copy.export,
                        [
                          ...(features.export.builtIn === false
                            ? []
                            : (["csv", "json"] as const).map((format) => ({
                                id: keyOf("built-in", format),
                                name: format.toUpperCase(),
                                icon: format,
                                disabled: blocked || !rows.length,
                                message: Message.BuiltInExportRequested({
                                  format,
                                  locale,
                                }),
                              }))),
                          ...(features.export.actions ?? []).map((action) => ({
                            ...action,
                            id: keyOf("custom", action.id),
                            message: Message.ExportRequested({
                              actionId: action.id,
                            }),
                          })),
                        ],
                        true,
                        undefined,
                        features.export.pending || model.exporting,
                        { toolbarIcon: "export" },
                      ),
                  ),
                ),
            }),
          features.refresh &&
            Button(h, {
              variant: "outline",
              props: { disabled: busy, focusableWhenDisabled: true },
              onPress: Message.RefreshRequested(),
            })
              .attr("aria-label", copy.refresh)
              .attr("aria-busy", busy ? "true" : undefined)
              .children(
                RefreshCw(h, {
                  size: 16,
                  className: busy ? "motion-safe:animate-spin" : undefined,
                }),
                h.span.class("hidden sm:inline").children(copy.refresh),
              ),
        ),
        (model.exportFailed || features.export?.failed) &&
          h.p
            .attr("role", "alert")
            .class("text-destructive mb-2 text-sm")
            .children(copy.exportFailed),
        (!gallery || updating) &&
          h.div
            .attr("role", busy ? "status" : undefined)
            .attr("aria-live", "polite")
            .class("sr-only")
            .children(
              updating ? copy.updating : busy ? copy.loading : undefined,
            ),
        gallery
          ? h.div
              .class("grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3")
              .children(
                status?.error !== undefined
                  ? h.div
                      .class("col-span-full")
                      .children(errorState(status.error))
                  : blocked
                    ? h.p.attr("role", "status").children(copy.loading)
                    : emptyResults
                      ? h.div.class("col-span-full").children(empty())
                      : renderGroups(rows, 0, ""),
              )
          : (() => {
              const renderTable = (list?: VirtualTableParts) => {
                const table = h.table
                  .class(
                    "table-fixed border-separate border-spacing-0 text-start text-sm",
                  )
                  .style({ width: "100%", minWidth: `${layoutWidth}px` })
                  .attr("aria-busy", busy ? "true" : undefined);
                return (list ? list.table(table) : table).children(
                  h.caption.class("sr-only").children(props.label),
                  h.thead
                    .class(
                      list
                        ? cn(
                            tableClasses.stickyHeader,
                            tableClasses.stickyHeaderRule,
                          )
                        : "[&_th]:border-b",
                    )
                    .children(
                      h.tr.children(
                        selection &&
                          h.th
                            .attr("scope", "col")
                            .class(tableClasses.selectionCell)
                            .children(
                              h.div
                                .class(tableClasses.selectionCenter)
                                .children(
                                  check(
                                    keyOf("select-all"),
                                    copy.selectAllRows,
                                    selectedHere > 0 &&
                                      selectedHere === ids.length,
                                    (checked) =>
                                      Message.SelectionRequested({
                                        rowIds: ids,
                                        checked,
                                      }),
                                    {
                                      disabled: blocked || ids.length === 0,
                                      indeterminate:
                                        selectedHere > 0 &&
                                        selectedHere < ids.length,
                                    },
                                  ),
                                ),
                            ),
                        draggable && h.th.attr("scope", "col").class("w-10"),
                        columns.map((column, index) => {
                          const fields = tableDataColumns([column]);
                          const owns = (id: string) =>
                            id === column.id ||
                            fields.some((field) => field.id === id);
                          const active = sort.find(({ id }) =>
                            owns(id),
                          )?.direction;
                          const filtered = activeFilters.filter(({ id }) =>
                            owns(id),
                          ).length;
                          const sorting =
                            features.sorting &&
                            fields.some(({ sortable }) => sortable !== false);
                          const filtering =
                            features.filtering &&
                            fields.some(
                              ({ filterable }) => filterable !== false,
                            );
                          const hiding =
                            features.columnVisibility &&
                            column.hideable !== false;
                          const width =
                            widths[index] ??
                            tableColumnWidth(column, model.columnSizing);
                          const { min, max } = tableColumnLimits(column);
                          return h.th
                            .key(column.id)
                            .class(
                              cn(tableClasses.header, "text-start font-medium"),
                            )
                            .style({
                              width: `${width}px`,
                            })
                            .attrs({
                              scope: "col",
                              "aria-label": column.headerName,
                              "aria-sort":
                                active === "asc"
                                  ? "ascending"
                                  : active === "desc"
                                    ? "descending"
                                    : undefined,
                            })
                            .children(
                              !sorting && !filtering && !hiding
                                ? h.div
                                    .class("truncate px-2 pe-4")
                                    .children(column.headerName)
                                : menu(
                                    keyOf("sort", column.id),
                                    column.headerName,
                                    column.headerName,
                                    [
                                      ...(sorting && column.fields?.length
                                        ? tableDataColumns([column])
                                            .filter(
                                              ({ sortable }) =>
                                                sortable !== false,
                                            )
                                            .map((field) => ({
                                              id: keyOf("sort", field.id),
                                              name: field.headerName,
                                              children: (
                                                ["asc", "desc"] as const
                                              ).map((direction) => ({
                                                id: direction,
                                                name:
                                                  direction === "asc"
                                                    ? copy.sortAsc
                                                    : direction === "desc"
                                                      ? copy.sortDesc
                                                      : copy.sortDesc,
                                                message: Message.SortRequested({
                                                  columnId: field.id,
                                                  direction,
                                                }),
                                              })),
                                            }))
                                        : sorting
                                          ? [
                                              {
                                                id: "asc",
                                                name: copy.sortAsc,
                                                icon: "asc" as const,
                                                message: Message.SortRequested({
                                                  columnId: column.id,
                                                  direction: "asc",
                                                }),
                                              },
                                              {
                                                id: "desc",
                                                name: copy.sortDesc,
                                                icon: "desc" as const,
                                                message: Message.SortRequested({
                                                  columnId: column.id,
                                                  direction: "desc",
                                                }),
                                              },
                                            ]
                                          : []),
                                      ...(sorting && active
                                        ? [
                                            {
                                              id: "clear-sort",
                                              name: copy.sortClear,
                                              icon: "clear" as const,
                                              message:
                                                Message.ColumnSortCleared({
                                                  id: column.id,
                                                }),
                                            },
                                          ]
                                        : []),
                                      ...(filtering
                                        ? tableDataColumns([column])
                                            .filter(
                                              ({ filterable }) =>
                                                filterable !== false,
                                            )
                                            .map((field, index) => ({
                                              id: keyOf("filter", field.id),
                                              name: column.fields?.length
                                                ? `${copy.filters}: ${field.headerName}`
                                                : copy.filters,
                                              ...filterSubmenu(field),
                                              icon: "filter" as const,
                                              separatorBefore:
                                                sorting && index === 0,
                                            }))
                                        : []),
                                      ...(filtering && filtered
                                        ? [
                                            {
                                              id: "clear-filter",
                                              name: copy.filterClear,
                                              icon: "clear" as const,
                                              message:
                                                Message.ColumnFiltersCleared({
                                                  id: column.id,
                                                }),
                                            },
                                          ]
                                        : []),
                                      ...(hiding
                                        ? [
                                            {
                                              id: "hide",
                                              name: copy.hideColumn,
                                              icon: "hide" as const,
                                              separatorBefore:
                                                sorting || filtering,
                                              message:
                                                Message.ColumnVisibilityChanged(
                                                  {
                                                    id: column.id,
                                                    visible: false,
                                                  },
                                                ),
                                            },
                                          ]
                                        : []),
                                    ],
                                    false,
                                    undefined,
                                    false,
                                    { filtered, sort: active },
                                  ),
                              column.resizable !== false &&
                                h.button
                                  .attr("type", "button")
                                  .attr("role", "separator")
                                  .attr("aria-orientation", "vertical")
                                  .attr("aria-valuemin", String(min))
                                  .attr("aria-valuemax", String(max))
                                  .attr("aria-valuenow", String(width))
                                  .attr(
                                    "aria-label",
                                    `${copy.resize}: ${column.headerName}`,
                                  )
                                  .class(tableClasses.resizeHandle)
                                  .on(
                                    "pointerdown",
                                    ({ x, button, pointerId }) =>
                                      button === 0
                                        ? Message.ResizeStarted({
                                            id: column.id,
                                            x,
                                            pointerId,
                                          })
                                        : undefined,
                                    {
                                      capturePointer: true,
                                      preventDefault: true,
                                    },
                                  )
                                  .on("pointermove", ({ x, pointerId }) =>
                                    model.resizing?.id === column.id
                                      ? Message.ResizeMoved({ x, pointerId })
                                      : undefined,
                                  )
                                  .on("pointerup", ({ pointerId }) =>
                                    Message.ResizeEnded({ pointerId }),
                                  )
                                  .on("pointercancel", ({ pointerId }) =>
                                    Message.ResizeEnded({ pointerId }),
                                  )
                                  .on(
                                    "dblclick",
                                    Message.ColumnResizeReset({
                                      id: column.id,
                                    }),
                                  )
                                  .on(
                                    "keydown",
                                    ({ key }) => {
                                      const delta = tableResizeStep(key);
                                      return delta
                                        ? Message.ColumnResized({
                                            id: column.id,
                                            delta,
                                          })
                                        : undefined;
                                    },
                                    { preventDefault: true },
                                  ),
                            );
                        }),
                        rowActions &&
                          h.th
                            .attr("scope", "col")
                            .class("w-10")
                            .attr("aria-label", copy.actions),
                      ),
                    ),
                  (list ? list.list(h.tbody) : h.tbody).children(
                    busy && rows.length === 0
                      ? tableLoadingGroupRows(
                          grouping.map((field) => ({
                            id: field.id,
                            groupIds: field.groups?.map(({ id }) => id),
                          })),
                          model.collapsedGroups,
                          status?.estimatedRows,
                        ).map((entry, row) =>
                          entry.kind === "group"
                            ? h.tr
                                .key(`loading-group-${row}`)
                                .attr("aria-hidden", "true")
                                .attr("data-table-slot", "loading-group")
                                .class(
                                  cn(tableClasses.group, "pointer-events-none"),
                                )
                                .children(
                                  h.td
                                    .class("p-0")
                                    .attr("colspan", String(span))
                                    .children(
                                      h.div
                                        .class(
                                          cn(
                                            tableClasses.groupContent,
                                            tableClasses.groupSticky,
                                          ),
                                        )
                                        .children(
                                          h.div
                                            .class(
                                              cn(
                                                tableClasses.groupTrigger,
                                                "cursor-default",
                                              ),
                                            )
                                            .style({
                                              paddingInlineStart: `${entry.depth * 20}px`,
                                            })
                                            .children(
                                              (entry.collapsed
                                                ? ChevronRight
                                                : ChevronDown)(h, {
                                                size: 16,
                                                className: "shrink-0",
                                              }),
                                              entry.id === undefined
                                                ? h.span.class(
                                                    cn(
                                                      tableLoadingClasses.shape,
                                                      tableLoadingClasses.groupPlaceholder,
                                                      "motion-safe:animate-pulse",
                                                    ),
                                                  )
                                                : h.span
                                                    .class(
                                                      tableLoadingClasses.groupLabel,
                                                    )
                                                    .children(
                                                      grouping[
                                                        entry.depth
                                                      ]?.groups?.find(
                                                        ({ id }) =>
                                                          id === entry.id,
                                                      )?.label ?? entry.id,
                                                    ),
                                            ),
                                          h.span.class(
                                            tableLoadingClasses.countPlaceholder,
                                          ),
                                          !!grouping[entry.depth]?.actions
                                            ?.length && skeletonAction(),
                                        ),
                                    ),
                                )
                            : h.tr
                                .key(`loading-${row}`)
                                .attr("aria-hidden", "true")
                                .attr("data-table-slot", "loading")
                                .class(
                                  cn(tableClasses.row, tableLoadingClasses.row),
                                )
                                .children(
                                  !!selection &&
                                    skeletonCell("selection", "boolean", true),
                                  draggable &&
                                    skeletonCell("drag", "drag", true),
                                  columns.map((column, index) =>
                                    skeletonCell(
                                      `column:${column.id}`,
                                      tableLoadingColumnShape(
                                        column.type,
                                        column.type === "text" ||
                                          column.type === "list"
                                          ? column.display
                                          : undefined,
                                        column.type === "reference"
                                          ? column.typeOptions?.imageVariant
                                          : undefined,
                                      ),
                                      false,
                                      row + index,
                                    ),
                                  ),
                                  rowActions &&
                                    h.td
                                      .key("actions")
                                      .class(tableClasses.actionsCell)
                                      .children(
                                        h.div
                                          .class(tableClasses.actionsAlign)
                                          .children(skeletonAction()),
                                      ),
                                  columnCount === 0 &&
                                    skeletonCell(
                                      "fallback",
                                      "text",
                                      false,
                                      row,
                                    ),
                                ),
                        )
                      : blocked || emptyResults
                        ? h.tr.children(
                            h.td
                              .attr("colspan", String(span))
                              .class("py-8 text-center")
                              .children(
                                h.div
                                  .class(tableEmptyClasses.viewport)
                                  .children(
                                    status?.error !== undefined
                                      ? errorState(status.error)
                                      : empty(),
                                  ),
                              ),
                          )
                        : list
                          ? list.items.flatMap((index) => {
                              const row = rows[index];
                              return row
                                ? [
                                    list.item({
                                      element: renderRow(row, rows, ""),
                                      index,
                                    }),
                                  ]
                                : [];
                            })
                          : renderGroups(rows, 0, ""),
                  ),
                );
              };
              const viewport = () =>
                h.div.class(
                  cn(
                    "@container overflow-auto",
                    fillHeight && "min-h-0 flex-1",
                    tableClasses.viewport,
                  ),
                );
              if (!virtual) return viewport().children(renderTable());
              return VirtualList(h, {
                props: {
                  keys: rows.map(({ id }) => id),
                  count: rows.length,
                  itemSize: virtual.itemSize,
                  measure: true,
                  overscan: virtual.overscan,
                  initialCount: virtual.initialCount,
                },
                view: (list) =>
                  virtual.scroll === "page"
                    ? h.div
                        .class(tableClasses.viewport)
                        .children(renderTable(list))
                    : list
                        .viewport(
                          fillHeight
                            ? viewport()
                            : viewport().style({
                                maxHeight: `${virtual.height}px`,
                              }),
                        )
                        .children(renderTable(list)),
              });
            })(),
        paginationVisible
          ? Pagination(h, {
              props: {
                className: tableFooterClass,
                locale,
                page,
                pageSize,
                pageSizes,
                pageCount,
                totalRows,
                selectedRows: selectedCount,
              },
              onEmit: {
                PageChanged: ({ page }) => Message.PageRequested({ page }),
                PageSizeChanged: ({ pageSize }) =>
                  Message.PageSizeRequested({ pageSize }),
              },
            })
          : (() => {
              const labels = paginationMessages(locale);
              const selectedResults = rows.filter(({ id }) => selected.has(id)).length;
              return h.div
                .attr("role", "status")
                .class(tableResultsFooterClass)
                .children(
                  h.span.children(labels.results(totalRows)),
                  selectedResults > 0 &&
                    h.span.children(labels.selectedOf(selectedResults, totalRows)),
                );
            })(),
      );
  },
});
