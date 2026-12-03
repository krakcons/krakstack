import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  DataTableItemSchema,
  DataTablePropsSchema,
  DataTableReferenceSchema,
  DataTableSortSchema,
  type DataTableCellValue,
  type DataTableColumn,
  type DataTableLabelsSchema,
  type DataTableProps,
  type DataTableRow,
  type DataTableSort,
} from "./schema";

type Labels = Required<typeof DataTableLabelsSchema.Type>;

export const defaultMessages = {
  en: {
    actions: "Actions",
    addItem: "Add item...",
    empty: "No results.",
    loading: "Loading...",
    removeItem: "Remove",
    selectAllRows: "Select all rows on this page",
    selectRow: "Select row",
    selected: "Selected",
    sortAsc: "Ascending",
    sortDesc: "Descending",
    sortClear: "Clear sorting",
  },
  fr: {
    actions: "Actions",
    addItem: "Ajouter un élément...",
    empty: "Aucun résultat.",
    loading: "Chargement...",
    removeItem: "Retirer",
    selectAllRows: "Sélectionner toutes les lignes de cette page",
    selectRow: "Sélectionner la ligne",
    selected: "Sélectionnés",
    sortAsc: "Croissant",
    sortDesc: "Décroissant",
    sortClear: "Effacer le tri",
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

const sortValue = (
  column: DataTableColumn,
  value: DataTableCellValue | undefined,
) => {
  switch (column.type) {
    case "text":
      return isTableText(value) ? value : null;
    case "number":
      return isTableNumber(value) ? value : null;
    case "boolean":
      return isTableBoolean(value) ? Number(value) : null;
    case "reference":
      return isTableReference(value) ? value.label : null;
    case "list":
      return isTableList(value)
        ? value.map(({ label }) => label).join(", ")
        : null;
  }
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
      const left = sortValue(column, leftRow.cells[id]);
      const right = sortValue(column, rightRow.cells[id]);
      if (left === null || right === null) {
        if (left === right) continue;
        const nullOrder = column.nulls === "first" ? -1 : 1;
        return left === null ? nullOrder : -nullOrder;
      }
      const comparison =
        isTableNumber(left) && isTableNumber(right)
          ? left - right
          : compareTableText(String(left), String(right), locale);
      if (comparison !== 0)
        return direction === "asc" ? comparison : -comparison;
    }
    return 0;
  });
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

const edit = UiSchema.TaggedEnum({
  SetBoolean: { value: Schema.Boolean },
  AddItem: { itemId: Schema.String },
  RemoveItem: { itemId: Schema.String },
}).annotate({ identifier: "DataTableEdit" });

export const DataTableEdit = edit;

const eventFields = {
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
  CellEditRequested: eventFields.CellEditRequested,
  RowActionRequested: eventFields.RowActionRequested,
  MenuOpened: { key: Schema.String },
  MenuClosed: { key: Schema.String },
  SortRequested: {
    columnId: Schema.String,
    direction: Schema.NullOr(DataTableSortSchema.fields.direction),
  },
  SelectionRequested: {
    rowId: Schema.NullOr(Schema.String),
    checked: Schema.Boolean,
  },
  BulkActionRequested: { actionId: Schema.String },
}).annotate({ identifier: "DataTableMessage" });

export const dataTableOptions = {
  name: "DataTable",
  props: DataTablePropsSchema,
  model: Schema.Struct({
    menu: Schema.NullOr(Schema.String),
    sort: Schema.Array(DataTableSortSchema),
  }).annotate({ identifier: "DataTableModel" }),
  message: DataTableMessage,
  events: DataTableEvents,
  restore: false,
} as const;

const available = (props: DataTableProps) =>
  !props.status?.loading && props.status?.error === undefined;

type TableModel = typeof dataTableOptions.model.Type;
type TableMessage = typeof DataTableMessage.Type;
type TableEvent = typeof DataTableEvents.Type;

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
    MenuOpened: ($, { key }) => $.evolve({ menu: key }),
    MenuClosed: ($, { key }) =>
      $.model.menu === key ? $.evolve({ menu: null }) : $.model,
    SortRequested: ($, { columnId, direction }) => {
      if (
        !$.props.columnDefs.some(
          ({ id, sortable }) => id === columnId && sortable !== false,
        )
      )
        return $.model;
      const sort = direction === null ? [] : [{ id: columnId, direction }];
      return $.evolve({
        sort: $.props.sort === undefined ? sort : $.model.sort,
      }).emit(DataTableEvents.SortChanged({ sort }));
    },
    SelectionRequested: ($, { rowId, checked }) => {
      if (!available($.props) || !$.props.selection) return $.model;
      const targets = $.props.rowData
        .filter(
          (row) =>
            row.selectable !== false && (rowId === null || row.id === rowId),
        )
        .map(({ id }) => id);
      if (targets.length === 0) return $.model;
      return $.emit(
        DataTableEvents.SelectionChanged({
          selectedRowIds: updateSelectedRows(
            $.props.selection.selectedRowIds,
            targets,
            checked,
          ),
        }),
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
      const rowIds = Array.from(new Set(selection.selectedRowIds));
      return rowIds.length > 0
        ? $.emit(DataTableEvents.BulkActionRequested({ actionId, rowIds }))
        : $.model;
    },
  });

export const dataTableBehaviours = {
  init: (): TableModel => ({ menu: null, sort: [] }),
  update,
};

export { DataTablePropsSchema } from "./schema";
