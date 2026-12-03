import { Html } from "effect/ui/html";
import { Checkbox, Menu } from "effect/ui/kit";
import { Button, buttonVariants } from "@/components/effectcn/button";
import {
  CheckboxIndicator,
  CheckboxRoot,
} from "@/components/effectcn/checkbox";
import { MenuPopup, MenuPositioner } from "@/components/effectcn/menu";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { cn } from "@/lib/utils";
import {
  DataTableEdit as Edit,
  DataTableMessage as Message,
  dataTableBehaviours,
  dataTableOptions,
  htmlDataTableMessages,
  isTableBoolean,
  isTableList,
  isTableNumber,
  isTableReference,
  isTableText,
  sortTableRows,
} from "./index";
import type { DataTableAction, DataTableColumn, DataTableRow } from "./schema";

export { DataTableEdit, DataTableEvents } from "./index";
export type {
  DataTableAction,
  DataTableCellValue,
  DataTableColumn,
  DataTableProps,
  DataTableRow,
  DataTableSort,
} from "./schema";

const keyOf = (...parts: string[]) => JSON.stringify(parts);
const cellClass = "px-3 py-2 align-middle";

export const DataTable = Html.component({
  ...dataTableOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...dataTableBehaviours,
  view: (h, model) => {
    const props = h.props;
    const locale = props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = htmlDataTableMessages(locale, props.messages);
    const sort = props.sort ?? model.sort;
    const selection = props.selection;
    const selected = new Set(selection?.selectedRowIds);
    const rows =
      props.sortMode === "server" || !sort.length
        ? props.rowData
        : sortTableRows(props.rowData, props.columnDefs, sort, locale);
    const rowActions = rows.some(({ actions }) => actions?.length);
    const ids = rows
      .filter(({ selectable }) => selectable !== false)
      .map(({ id }) => id);
    const selectedHere = ids.filter((id) => selected.has(id)).length;
    const status = props.status;
    const blocked = status?.loading === true || status?.error !== undefined;
    const primarySort = sort[0];
    const number = new Intl.NumberFormat(locale);
    const menu = (
      key: string,
      label: string,
      accessibleLabel: string,
      items: readonly (DataTableAction & { message: typeof Message.Type })[],
    ) =>
      Menu(h, {
        key,
        props: {
          open: model.menu === key,
          items: items.map(({ id, name, disabled }) => ({
            value: id,
            label: name,
            disabled,
          })),
          modal: false,
          align: "start",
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
          RequestedQuery: () => undefined,
          Settled: () => undefined,
        },
        view: (menu) =>
          h.div.children(
            menu
              .trigger({
                element: h.button
                  .class(buttonVariants({ variant: "ghost", size: "sm" }))
                  .attr("aria-label", accessibleLabel),
              })
              .children(label),
            MenuPositioner(h, menu).children(
              MenuPopup(h, menu).children(
                menu.list(h.div.class("outline-none")).children(
                  items.map(({ id, name, variant }) =>
                    menu
                      .item({
                        element: h.div.class(
                          cn(
                            "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground relative flex min-h-[30px] cursor-default items-center gap-2 rounded-sm px-2 whitespace-nowrap outline-none select-none data-[disabled]:opacity-45",
                            variant === "destructive" &&
                              "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive",
                          ),
                        ),
                        value: id,
                      })
                      .children(name),
                  ),
                ),
              ),
            ),
          ),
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
    ) =>
      Checkbox(h, {
        key,
        props: { checked, ...options },
        onEmit: { Toggled: ({ checked }) => onToggle(checked) },
        view: (checkbox) =>
          CheckboxRoot(h, checkbox)
            .attr("aria-label", label)
            .children(CheckboxIndicator(h, checkbox)),
      });
    const cell = (column: DataTableColumn, row: DataTableRow) => {
      const value = row.cells[column.id];
      const empty = column.emptyLabel ?? "—";
      const disabled = row.disabledColumnIds?.includes(column.id);
      const edit = (edit: typeof Edit.Type) =>
        Message.CellEditRequested({ rowId: row.id, columnId: column.id, edit });
      switch (column.type) {
        case "number":
          return isTableNumber(value) ? number.format(value) : empty;
        case "boolean":
          return isTableBoolean(value)
            ? check(
                keyOf("edit", row.id, column.id),
                `${column.headerName}: ${row.label}`,
                value,
                (value) => edit(Edit.SetBoolean({ value })),
                { readOnly: !column.editable || disabled },
              )
            : empty;
        case "reference":
          return isTableReference(value)
            ? h.div
                .class("grid gap-1")
                .children(
                  h.span.class("font-medium").children(value.label),
                  value.description &&
                    h.span
                      .class("text-muted-foreground text-xs")
                      .children(value.description),
                )
            : empty;
        case "list": {
          const current = isTableList(value) ? value : [];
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
                        "bg-muted rounded-sm ps-2 inline-flex items-center gap-1",
                      )
                      .children(
                        label,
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
              ),
          );
        }
        case "text":
          return isTableText(value) ? value : empty;
      }
    };
    return h.section.class(cn("grid gap-2", props.className)).children(
      selection &&
        !blocked &&
        h.div.class("flex items-center gap-2").children(
          h.p
            .attr("role", "status")
            .class("text-muted-foreground text-sm")
            .children(`${copy.selected}: ${selected.size}`),
          selected.size > 0 &&
            selection.bulkActions &&
            selection.bulkActions.length > 0 &&
            menu(
              keyOf("bulk"),
              copy.actions,
              `${copy.actions} (${copy.selected}: ${selected.size})`,
              selection.bulkActions.map((action) => ({
                ...action,
                message: Message.BulkActionRequested({ actionId: action.id }),
              })),
            ),
        ),
      h.div.class("overflow-x-auto rounded-md border").children(
        h.table
          .class("w-full text-start text-sm")
          .attr("aria-busy", status?.loading ? "true" : undefined)
          .children(
            h.caption.class("sr-only").children(props.label),
            h.thead.children(
              h.tr.class("bg-muted/60 border-b").children(
                selection &&
                  h.th
                    .attr("scope", "col")
                    .class(cellClass)
                    .children(
                      check(
                        keyOf("select-all"),
                        copy.selectAllRows,
                        selectedHere > 0 && selectedHere === ids.length,
                        (checked) =>
                          Message.SelectionRequested({ rowId: null, checked }),
                        {
                          disabled: blocked || ids.length === 0,
                          indeterminate:
                            selectedHere > 0 && selectedHere < ids.length,
                        },
                      ),
                    ),
                props.columnDefs.map((column) => {
                  const active =
                    primarySort?.id === column.id
                      ? primarySort.direction
                      : undefined;
                  const sortLabel =
                    active === "asc"
                      ? copy.sortAsc
                      : active === "desc"
                        ? copy.sortDesc
                        : undefined;
                  return h.th
                    .key(column.id)
                    .class(`${cellClass} text-start`)
                    .attrs({
                      scope: "col",
                      "aria-sort":
                        active === "asc"
                          ? "ascending"
                          : active === "desc"
                            ? "descending"
                            : undefined,
                    })
                    .children(
                      column.sortable === false
                        ? column.headerName
                        : menu(
                            keyOf("sort", column.id),
                            `${column.headerName}${active === "asc" ? " ↑" : active === "desc" ? " ↓" : ""}`,
                            sortLabel
                              ? `${column.headerName} (${sortLabel})`
                              : column.headerName,
                            [
                              {
                                id: "asc",
                                name: copy.sortAsc,
                                message: Message.SortRequested({
                                  columnId: column.id,
                                  direction: "asc",
                                }),
                              },
                              {
                                id: "desc",
                                name: copy.sortDesc,
                                message: Message.SortRequested({
                                  columnId: column.id,
                                  direction: "desc",
                                }),
                              },
                              {
                                id: "clear",
                                name: copy.sortClear,
                                disabled: sort.length === 0,
                                message: Message.SortRequested({
                                  columnId: column.id,
                                  direction: null,
                                }),
                              },
                            ],
                          ),
                    );
                }),
                rowActions &&
                  h.th
                    .attr("scope", "col")
                    .class(cellClass)
                    .children(copy.actions),
              ),
            ),
            h.tbody.children(
              blocked || rows.length === 0
                ? h.tr.children(
                    h.td
                      .attr(
                        "colspan",
                        String(
                          Math.max(
                            1,
                            props.columnDefs.length +
                              Number(Boolean(selection)) +
                              Number(rowActions),
                          ),
                        ),
                      )
                      .class("py-8 text-center")
                      .children(
                        status?.error !== undefined
                          ? h.p
                              .attr("role", "alert")
                              .class("text-destructive")
                              .children(status.error)
                          : h.p
                              .attr("role", "status")
                              .children(
                                status?.loading
                                  ? copy.loading
                                  : (status?.empty ?? copy.empty),
                              ),
                      ),
                  )
                : rows.map((row) =>
                    h.tr
                      .key(row.id)
                      .class(
                        "border-b last:border-0 data-[selected]:bg-muted/40",
                      )
                      .attr(
                        "data-selected",
                        selected.has(row.id) ? "" : undefined,
                      )
                      .children(
                        selection &&
                          h.td.class(cellClass).children(
                            check(
                              keyOf("select", row.id),
                              `${copy.selectRow}: ${row.label}`,
                              selected.has(row.id),
                              (checked) =>
                                Message.SelectionRequested({
                                  rowId: row.id,
                                  checked,
                                }),
                              { disabled: row.selectable === false },
                            ),
                          ),
                        props.columnDefs.map((column) =>
                          h.td
                            .key(column.id)
                            .class(cellClass)
                            .children(cell(column, row)),
                        ),
                        rowActions &&
                          h.td.class(cellClass).children(
                            row.actions &&
                              row.actions.length > 0 &&
                              menu(
                                keyOf("row", row.id),
                                copy.actions,
                                `${copy.actions}: ${row.label}`,
                                row.actions.map((action) => ({
                                  ...action,
                                  message: Message.RowActionRequested({
                                    rowId: row.id,
                                    actionId: action.id,
                                  }),
                                })),
                              ),
                          ),
                      ),
                  ),
            ),
          ),
      ),
    );
  },
});
