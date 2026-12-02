import type { View } from "@effect/ui";
import { Html } from "@effect/ui/html";
import {
  Avatar,
  Button,
  Checkbox,
  Input,
  Menu,
  Popover,
  VirtualList,
} from "@effect/ui-kit";
import {
  dataTableBehavior,
  dataTableOptions,
  DataTableMessage,
  getDataTableCellText,
  getDataTableFilter,
  DataTableFilterOperator,
  getDataTableGroups,
  getDataTableMembers,
  getDataTablePage,
  getDataTableValue,
  getVisibleColumns,
  type DataTableGroup,
  type DataTableRow,
} from "./index.ts";

const dragType = "application/x-krakstack-data-table-row";
const toolbarIcons: Readonly<Record<string, string>> = {
  filters: "M4 7h16M7 12h10m-7 5h4",
  sorting: "m3 16 4 4 4-4M7 4v16m6-12 4-4 4 4m-4-4v16",
  columns: "M3 5h18v14H3zM9 5v14m6-14v14",
  "group-by": "M4 6h16M4 12h16M4 18h16",
  view: "M3 4h18v16H3zM3 10h18M11 10v10",
  export: "M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4",
};

export const DataTable = Html.component(dataTableOptions).make({
  ...dataTableBehavior,
  view: (h, model) => {
    const { actions = [], features, labels, locale } = h.props;
    const columns = getVisibleColumns(h.props, model);
    const { rows, page, pageCount, sort } = getDataTablePage(h.props, model);
    const hasActions =
      actions.length > 0 || features?.reordering || features?.rowActivation;
    const format = new Intl.NumberFormat(locale);
    const copy = (id: string) => features?.controls[id] ?? id;
    const canDrag = features?.reordering && !sort;
    const span = String(
      columns.length +
        Number(Boolean(hasActions)) +
        Number(Boolean(features?.selection)) +
        Number(Boolean(canDrag)),
    );
    const groups = getDataTableGroups(h.props, model, rows);
    const columnWidth = (column: (typeof columns)[number]) =>
      column.kind === "members" ? 280 : column.kind === "reference" ? 210 : 208;
    const tableWidth =
      columns.reduce((sum, column) => sum + columnWidth(column), 0) +
      40 *
        (Number(Boolean(features?.selection)) +
          Number(Boolean(canDrag)) +
          Number(Boolean(hasActions)));
    const button = (
      label: string,
      onPress: typeof DataTableMessage.Type,
      disabled = false,
    ) =>
      Button(h, { onPress, props: { disabled } })
        .class("btn")
        .attr("data-variant", "outline")
        .children(label);
    const checkbox = (
      id: string,
      label: string,
      checked: boolean,
      message: typeof DataTableMessage.Type,
      iconOnly = false,
    ) =>
      Checkbox(h, {
        key: id,
        props: { checked },
        onEmit: { Toggled: () => message },
        view: (checkbox) =>
          checkbox
            .root(h.button.class("btn data-table-checkbox"))
            .attr("data-variant", "ghost")
            .attr("aria-label", label)
            .children(
              checkbox
                .indicator(h.span.class("data-table-checkmark"))
                .attr("aria-hidden", "true")
                .children(checked ? "✓" : ""),
              !iconOnly && label,
            ),
      });
    const menu = (
      id: string,
      label: string,
      children: View.Input<typeof DataTableMessage.Type>,
      triggerText = label,
    ) => {
      const triggerId = h.id("table-dropdown", id);
      const toolbarIcon = Object.hasOwn(toolbarIcons, id)
        ? toolbarIcons[id]
        : undefined;
      return Popover(h, {
        key: id,
        props: {
          open: model.popup === id,
          triggerId,
          sideOffset: toolbarIcon ? 8 : 4,
          alignOffset: toolbarIcon ? -4 : 0,
          align: "start",
          positionMethod: "fixed",
        },
        onEmit: {
          RequestedOpen: () => DataTableMessage.RequestedOpenPopover({ id }),
          RequestedClose: () => DataTableMessage.RequestedClosePopover({ id }),
          Settled: () => undefined,
        },
        view: (popover) =>
          h.div(
            popover
              .trigger({
                element: h.button
                  .attr("id", triggerId)
                  .class("btn data-table-dropdown-trigger")
                  .attr("data-variant", "ghost"),
              })
              .attr("aria-label", label)
              .children(
                toolbarIcon &&
                  h.svg
                    .class("size-4 shrink-0")
                    .attr("viewBox", "0 0 24 24")
                    .attr("fill", "none")
                    .attr("stroke", "currentColor")
                    .attr("stroke-width", "2")
                    .attr("stroke-linecap", "round")
                    .attr("stroke-linejoin", "round")
                    .attr("aria-hidden", "true")
                    .children(h.path.attr("d", toolbarIcon)),
                triggerText,
              ),
            popover
              .portal(h.div)
              ?.children(
                popover
                  .positioner(h.div.class("data-table-dropdown-positioner"))
                  .children(
                    popover
                      .popup(
                        h.div.class(
                          "data-table-popup",
                          toolbarIcon && "data-table-toolbar-popup",
                        ),
                      )
                      .children(
                        popover.title(h.h2.class("sr-only")).children(label),
                        children,
                      ),
                  ),
              ),
          ),
      });
    };

    const actionMenu = (
      id: string,
      label: string,
      items: readonly {
        value: string;
        label: string;
        message: typeof DataTableMessage.Type;
        disabled?: boolean;
        variant?: "destructive";
      }[],
      triggerText = label,
    ) => {
      const triggerId = h.id("table-action-menu", id);
      const toolbar = id === "export";
      return Menu(h, {
        key: id,
        props: {
          open: model.popup === id,
          triggerId,
          items,
          locale,
          align: toolbar ? "start" : "end",
          sideOffset: toolbar ? 8 : 4,
          alignOffset: toolbar ? -4 : 0,
          positionMethod: "fixed",
        },
        onEmit: {
          RequestedOpen: () => DataTableMessage.RequestedOpenPopover({ id }),
          RequestedClose: () => DataTableMessage.RequestedClosePopover({ id }),
          Picked: ({ value }) =>
            items.find((item) => item.value === value)?.message,
          Highlighted: () => undefined,
          RequestedQuery: () => undefined,
          Settled: () => undefined,
        },
        view: (menu) =>
          h.div(
            menu
              .trigger({
                element: h.button
                  .attr("id", triggerId)
                  .class("btn data-table-dropdown-trigger")
                  .attr("data-variant", "ghost")
                  .attr("aria-label", label),
              })
              .children(
                toolbar &&
                  h.svg
                    .class("size-4 shrink-0")
                    .attr("viewBox", "0 0 24 24")
                    .attr("fill", "none")
                    .attr("stroke", "currentColor")
                    .attr("stroke-width", "2")
                    .attr("stroke-linecap", "round")
                    .attr("stroke-linejoin", "round")
                    .attr("aria-hidden", "true")
                    .children(h.path.attr("d", toolbarIcons.export!)),
                triggerText,
              ),
            menu
              .positioner(h.div.class("data-table-dropdown-positioner"))
              .children(
                menu
                  .popup(
                    h.div.class(
                      "data-table-popup",
                      toolbar && "data-table-toolbar-popup",
                    ),
                  )
                  .attr("aria-label", label)
                  .children(
                    items.map((item) =>
                      menu
                        .item({
                          element: h.div
                            .class("data-table-menu-item")
                            .attr("data-variant", item.variant),
                          value: item.value,
                        })
                        .children(item.label),
                    ),
                  ),
              ),
          ),
      });
    };

    const renderCell = (
      row: DataTableRow,
      column: (typeof columns)[number],
    ) => {
      const text = getDataTableCellText(row, column.id);
      const value = getDataTableValue(h.props, row, column.id);
      switch (column.kind) {
        case "title":
          return h.div
            .class("grid gap-1")
            .children(
              h.strong(text),
              h.small.class("text-muted-foreground").children(row.id),
            );
        case "muted":
          return h.span
            .class("block max-w-sm whitespace-normal text-muted-foreground")
            .children(text);
        case "reference":
          return h.div.class("flex items-center gap-2").children(
            Avatar(h, {
              key: `avatar:${row.id}:${column.id}`,
              props: { src: row.reference?.image },
              view: (avatar) =>
                avatar
                  .root(h.span.class("avatar"))
                  .children(
                    avatar.image(h.img.attr("alt", "")),
                    avatar
                      .fallback(h.span.attr("aria-hidden", "true"))
                      ?.children(text.slice(0, 2).toUpperCase()),
                  ),
            }),
            h.div
              .class("grid")
              .children(
                text,
                h.small
                  .class("text-muted-foreground")
                  .children(row.reference?.description ?? ""),
              ),
          );
        case "badge":
          return h.span
            .class("badge")
            .attr(
              "data-variant",
              getDataTableCellText(row, "shipped") === "true"
                ? "default"
                : "secondary",
            )
            .children(text);
        case "icons":
          return menu(
            `owner:${row.id}:${column.id}`,
            `${text.slice(0, 2).toUpperCase()} · ${copy("ownerActions")}`,
            (features?.ownerActions ?? []).map((action) =>
              button(
                action.label,
                DataTableMessage.ClickedOwnerAction({
                  rowId: row.id,
                  actionId: action.id,
                }),
              )
                .key(action.id)
                .attr("data-variant", action.variant ?? "outline"),
            ),
          );
        case "members": {
          const members = getDataTableMembers(h.props, row);
          const ids = new Set(members.map(({ id }) => id));
          return h.div.class("grid gap-1").children(
            h.span(
              members.length
                ? members
                    .slice(0, 3)
                    .map(({ label }) => label)
                    .join(", ") +
                    (members.length > 3
                      ? ` +${format.format(members.length - 3)}`
                      : "")
                : copy("noMembers"),
            ),
            menu(
              `members:${row.id}:${column.id}`,
              copy("members"),
              h.div.class("max-h-48 overflow-auto").children(
                (features?.members ?? []).map((member) =>
                  checkbox(
                    `member:${row.id}:${column.id}:${member.id}`,
                    member.label,
                    ids.has(member.id),
                    DataTableMessage.MovedMember({
                      rowId: row.id,
                      memberId: member.id,
                      added: !ids.has(member.id),
                    }),
                  ),
                ),
              ),
            ),
          );
        }
        case "number":
          return typeof value === "number" ? format.format(value) : text;
        case "boolean":
          return typeof value === "boolean" ? copy(value ? "yes" : "no") : text;
        case "date":
        case "dateTime": {
          const date = new Date(text);
          return Number.isNaN(date.getTime())
            ? text
            : new Intl.DateTimeFormat(locale, {
                dateStyle: "medium",
                timeZone: "UTC",
                ...(column.kind === "dateTime"
                  ? { timeStyle: "short", hour12: false }
                  : {}),
              }).format(date);
        }
        default:
          return text;
      }
    };

    const dragHandle = (row: DataTableRow) =>
      h.span
        .class(
          "inline-flex size-7 cursor-grab items-center justify-center text-muted-foreground",
        )
        .attr("aria-hidden", "true")
        .draggable({ [dragType]: row.id }, { effectAllowed: "move" })
        .children("⠿");
    const rowControls = (row: DataTableRow) => {
      const visibleActions = actions.filter(
        ({ id }) => !row.hiddenActions?.includes(id),
      );
      const index = rows.findIndex(({ id }) => id === row.id);
      const groupMatches = (target: DataTableRow) =>
        model.groups.every(
          (id) =>
            getDataTableCellText(target, id) === getDataTableCellText(row, id),
        );
      const previous = rows.slice(0, index).reverse().find(groupMatches);
      const next = rows.slice(index + 1).find(groupMatches);
      return h.div.class("flex flex-wrap items-center gap-1").children(
        features?.rowActivation &&
          button(
            copy("activate"),
            DataTableMessage.ClickedRow({ rowId: row.id }),
          ).class("sr-only focus:not-sr-only"),
        (visibleActions.length > 0 || canDrag) &&
          (features
            ? actionMenu(
                `actions:${row.id}`,
                labels.actions,
                [
                  ...visibleActions.map((action) => ({
                    value: `action:${action.id}`,
                    label: action.label,
                    ...(action.variant ? { variant: action.variant } : {}),
                    message: DataTableMessage.ClickedRowAction({
                      rowId: row.id,
                      actionId: action.id,
                    }),
                  })),
                  ...(canDrag
                    ? [
                        {
                          value: "move-up",
                          label: copy("moveUp"),
                          disabled: !previous,
                          message: DataTableMessage.DroppedRow({
                            rowId: row.id,
                            targetId: previous?.id ?? row.id,
                          }),
                        },
                        {
                          value: "move-down",
                          label: copy("moveDown"),
                          disabled: !next,
                          message: DataTableMessage.DroppedRow({
                            rowId: row.id,
                            targetId: next?.id ?? row.id,
                          }),
                        },
                      ]
                    : []),
                  ...(features.groups ?? [])
                    .filter(
                      (group) =>
                        group.movable && model.groups.includes(group.id),
                    )
                    .flatMap((group) =>
                      group.values.map(({ id, label }) => ({
                        value: JSON.stringify(["group", group.id, id]),
                        label: `${copy("moveTo")}: ${label}`,
                        message: DataTableMessage.DroppedInGroup({
                          rowId: row.id,
                          columnId: group.id,
                          value: id,
                        }),
                        disabled: getDataTableCellText(row, group.id) === id,
                      })),
                    ),
                ],
                "⋯",
              )
            : visibleActions.map((action) =>
                button(
                  action.label,
                  DataTableMessage.ClickedRowAction({
                    rowId: row.id,
                    actionId: action.id,
                  }),
                ).key(action.id),
              )),
        canDrag && model.view === "gallery" && dragHandle(row),
      );
    };
    const rowSelection = (row: DataTableRow) =>
      checkbox(
        `row:${row.id}`,
        `${copy("selectRow")} ${getDataTableCellText(row, features?.gallery?.title ?? columns[0]?.id ?? "") || row.id}`,
        model.selected.includes(row.id),
        DataTableMessage.ToggledRow({ rowId: row.id }),
        model.view === "table",
      );
    const renderRow = (row: DataTableRow) => {
      const tr = h.tr.key(`row:${row.id}`).class("data-table-row");
      if (model.selected.includes(row.id)) tr.attr("data-state", "selected");
      if (features?.rowActivation)
        tr.on("click", DataTableMessage.ClickedRow({ rowId: row.id }));
      if (features?.reordering && !sort)
        tr.dropTarget({ accepts: [dragType], dropEffect: "move" }).on(
          "drop",
          ({ data }) =>
            DataTableMessage.DroppedRow({
              rowId: data[dragType] ?? "",
              targetId: row.id,
            }),
        );
      return tr.children(
        features?.selection &&
          h.td.class("data-table-selection").children(rowSelection(row)),
        canDrag && h.td.class("data-table-selection").children(dragHandle(row)),
        columns.map((column) =>
          h.td.key(column.id).children(renderCell(row, column)),
        ),
        hasActions &&
          h.td.class("data-table-row-actions").children(rowControls(row)),
      );
    };
    const groupBar = (group: DataTableGroup) => {
      const collapsed = model.collapsed.includes(group.key);
      const bar = h.div.class("flex items-center gap-2 px-2 py-2");
      if (group.movable)
        bar
          .dropTarget({ accepts: [dragType], dropEffect: "move" })
          .on("drop", ({ data }) =>
            DataTableMessage.DroppedInGroup({
              rowId: data[dragType] ?? "",
              columnId: group.columnId,
              value: group.value,
            }),
          );
      return bar.children(
        button(
          `${collapsed ? "▸" : "▾"} ${group.label}`,
          DataTableMessage.ToggledGroupRows({ groupKey: group.key }),
        )
          .class("mr-auto")
          .attr("data-variant", "ghost")
          .attr("aria-expanded", collapsed ? "false" : "true"),
        h.span
          .class("badge")
          .attr("data-variant", "secondary")
          .children(format.format(group.rows.length)),
        (features?.groupActions?.length ?? 0) > 0 &&
          menu(
            `group:${group.key}`,
            copy("groupActions"),
            (features?.groupActions ?? []).map((action) =>
              button(
                action.label,
                DataTableMessage.ClickedGroupAction({
                  group: group.label,
                  actionId: action.id,
                }),
              ).key(action.id),
            ),
            "⋯",
          ),
      );
    };
    const groupRows = (
      group: DataTableGroup,
    ): ReturnType<typeof renderRow>[] => [
      h.tr
        .key(`group:${group.key}`)
        .class("data-table-group-row")
        .children(h.td.attr("colspan", span).children(groupBar(group))),
      ...(model.collapsed.includes(group.key)
        ? []
        : group.children.length
          ? group.children.flatMap(groupRows)
          : group.rows.length
            ? group.rows.map(renderRow)
            : [
                h.tr
                  .key(`empty:${group.key}`)
                  .children(
                    h.td
                      .attr("colspan", span)
                      .children(`${copy("emptyGroup")} ${group.label}`),
                  ),
              ]),
    ];
    const gallery = features?.gallery;
    const galleryRows = (items: readonly DataTableRow[]) =>
      h.div.class("data-table-gallery").children(
        items.map((row) => {
          const card = h.article.key(row.id).class("card");
          if (features?.rowActivation)
            card.on("click", DataTableMessage.ClickedRow({ rowId: row.id }));
          if (features?.reordering && !sort)
            card
              .dropTarget({ accepts: [dragType], dropEffect: "move" })
              .on("drop", ({ data }) =>
                DataTableMessage.DroppedRow({
                  rowId: data[dragType] ?? "",
                  targetId: row.id,
                }),
              );
          return card.children(
            h.header(
              h.h3(gallery ? getDataTableCellText(row, gallery.title) : row.id),
            ),
            h.section
              .class("grid gap-2")
              .children(
                h.p(
                  gallery ? getDataTableCellText(row, gallery.description) : "",
                ),
                h.div
                  .class("flex flex-wrap gap-1")
                  .children(
                    (gallery?.tags ?? []).map((id) =>
                      h.span
                        .key(id)
                        .class("badge")
                        .attr("data-variant", "secondary")
                        .children(getDataTableCellText(row, id)),
                    ),
                  ),
                features?.selection && rowSelection(row),
                rowControls(row),
              ),
          );
        }),
      );
    const galleryGroup = (
      group: DataTableGroup,
    ): ReturnType<typeof galleryRows> =>
      h.div
        .key(group.key)
        .class("grid gap-2")
        .children(
          groupBar(group),
          !model.collapsed.includes(group.key) &&
            (group.children.length
              ? group.children.map(galleryGroup)
              : group.rows.length
                ? galleryRows(group.rows)
                : h.p(`${copy("emptyGroup")} ${group.label}`)),
        );

    const virtual =
      h.props.virtualization !== false &&
      !features?.reordering &&
      groups.length === 0 &&
      rows.length >= (h.props.virtualization === true ? 1 : 100);
    const tableHeader = () => {
      const header = h.tr;
      if (virtual) header.attr("aria-rowindex", "1");
      return h.thead(
        header.children(
          features?.selection &&
            h.th
              .class("data-table-selection")
              .attr("scope", "col")
              .children(
                rows.length > 0 &&
                  checkbox(
                    "select-page",
                    copy("selectPage"),
                    rows.every(({ id }) => model.selected.includes(id)),
                    DataTableMessage.ToggledPage(),
                    true,
                  ),
              ),
          canDrag &&
            h.th
              .class("data-table-selection")
              .attr("scope", "col")
              .children(h.span.class("sr-only").children(copy("moveTo"))),
          columns.map((column) => {
            const direction =
              sort?.columnId === column.id ? sort.direction : undefined;
            const cell = h.th
              .key(column.id)
              .attr("scope", "col")
              .style({ width: `${columnWidth(column)}px` });
            if (direction) cell.attr("aria-sort", direction);
            return cell.children(
              column.sortable
                ? Button(h, {
                    onPress: DataTableMessage.ClickedSort({
                      columnId: column.id,
                    }),
                  })
                    .class("btn data-table-header-button")
                    .attr("data-variant", "ghost")
                    .children(
                      column.label,
                      direction &&
                        h.span
                          .attr("aria-hidden", "true")
                          .children(direction === "ascending" ? " ↑" : " ↓"),
                    )
                : column.label,
            );
          }),
          hasActions &&
            h.th
              .class("data-table-row-actions")
              .attr("scope", "col")
              .children(h.span.class("sr-only").children(labels.actions)),
        ),
      );
    };
    const renderTable = () =>
      virtual
        ? VirtualList(h, {
            key: String(page),
            props: {
              keys: rows.map(({ id }) => id),
              itemSize: 64,
              initialCount: 12,
              overscan: 4,
              firstPosition: 2,
            },
            view: (list) =>
              list
                .viewport(
                  h.div
                    .class("table-container")
                    .style({ maxHeight: "30rem", overflow: "auto" }),
                )
                .children(
                  list
                    .table(
                      h.table
                        .class("table data-table-grid")
                        .style({ minWidth: `${tableWidth}px` }),
                    )
                    .children(
                      h.caption(labels.caption),
                      tableHeader(),
                      list.list(h.tbody).children(
                        list.items.flatMap((index) => {
                          const row = rows[index];
                          return row
                            ? [list.item({ element: renderRow(row), index })]
                            : [];
                        }),
                      ),
                    ),
                ),
          })
        : h.div.class("table-container").children(
            h.table
              .class("table data-table-grid")
              .style({ minWidth: `${tableWidth}px` })
              .children(
                h.caption(labels.caption),
                tableHeader(),
                h.tbody(
                  groups.length
                    ? groups.flatMap(groupRows)
                    : rows.length
                      ? rows.map(renderRow)
                      : h.tr(h.td.attr("colspan", span).children(labels.empty)),
                ),
              ),
          );

    return h.div.class("grid min-w-0 gap-3").children(
      h.div
        .class(
          "data-table-toolbar grid min-w-0 items-start gap-2 pb-1 md:grid-cols-[minmax(12rem,1fr)_minmax(0,auto)]",
        )
        .children(
          h.div.class("relative min-w-0").children(
            h.svg
              .attr("viewBox", "0 0 24 24")
              .attr("fill", "none")
              .attr("stroke", "currentColor")
              .attr("stroke-width", "2")
              .attr("aria-hidden", "true")
              .class(
                "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground",
              )
              .children(
                h.circle.attr("cx", "11").attr("cy", "11").attr("r", "8"),
                h.path.attr("d", "m21 21-4.35-4.35"),
              ),
            Input(h, {
              props: { value: model.search },
              onUpdate: ({ value }) =>
                DataTableMessage.UpdatedSearch({ value }),
            })
              .class("input w-full px-9")
              .attr("type", "search")
              .attr("aria-label", labels.search)
              .attr("placeholder", labels.search),
          ),
          features &&
            h.div.class("data-table-tools").children(
              menu(
                "filters",
                copy("filters"),
                h.div.class("grid gap-1").children(
                  h.props.columns.map(({ id, label, kind }) => {
                    const filter = getDataTableFilter(model, id);
                    const range =
                      kind === "number" ||
                      kind === "date" ||
                      kind === "dateTime";
                    return h.fieldset.key(id).children(
                      h.legend(label),
                      h.div.class("flex flex-wrap gap-1").children(
                        DataTableFilterOperator.literals
                          .filter((operator) =>
                            range
                              ? ["contains", "equals", "min", "max"].includes(
                                  operator,
                                )
                              : operator !== "min" && operator !== "max",
                          )
                          .map((operator) =>
                            button(
                              copy(operator),
                              DataTableMessage.PickedFilterOperator({
                                columnId: id,
                                operator,
                              }),
                            )
                              .key(operator)
                              .attr(
                                "aria-pressed",
                                filter.operator === operator ? "true" : "false",
                              ),
                          ),
                      ),
                      kind === "boolean"
                        ? h.div.class("flex gap-1").children(
                            button(
                              copy("yes"),
                              DataTableMessage.UpdatedFilter({
                                columnId: id,
                                value: "true",
                              }),
                            ).attr(
                              "aria-pressed",
                              filter.value === "true" ? "true" : "false",
                            ),
                            button(
                              copy("no"),
                              DataTableMessage.UpdatedFilter({
                                columnId: id,
                                value: "false",
                              }),
                            ).attr(
                              "aria-pressed",
                              filter.value === "false" ? "true" : "false",
                            ),
                            button(
                              copy("any"),
                              DataTableMessage.UpdatedFilter({
                                columnId: id,
                                value: "",
                              }),
                            ).attr(
                              "aria-pressed",
                              filter.value === "" ? "true" : "false",
                            ),
                          )
                        : Input(h, {
                            props: { value: filter.value },
                            onUpdate: ({ value }) =>
                              DataTableMessage.UpdatedFilter({
                                columnId: id,
                                value,
                              }),
                          })
                            .class("input")
                            .attr("aria-label", label)
                            .attr(
                              "type",
                              kind === "number"
                                ? "number"
                                : kind === "date" || kind === "dateTime"
                                  ? "date"
                                  : "text",
                            ),
                    );
                  }),
                ),
              ),
              menu(
                "sorting",
                copy("sorting"),
                h.div.class("grid gap-1").children(
                  sort &&
                    button(copy("clearSort"), DataTableMessage.ClearedSort()),
                  columns
                    .filter(({ sortable }) => sortable)
                    .map(({ id, label }) =>
                      button(
                        sort?.columnId === id
                          ? `${label} ${sort.direction === "ascending" ? "↑" : "↓"}`
                          : label,
                        DataTableMessage.ClickedSort({ columnId: id }),
                      ).key(id),
                    ),
                ),
              ),
              menu(
                "columns",
                copy("columns"),
                h.div
                  .class("grid gap-1")
                  .children(
                    h.props.columns.map(({ id, label }) =>
                      checkbox(
                        `column:${id}`,
                        label,
                        !model.hidden.includes(id),
                        DataTableMessage.ToggledColumn({ columnId: id }),
                      ),
                    ),
                  ),
              ),
              (features.groups?.length ?? 0) > 0 &&
                menu(
                  "group-by",
                  copy("groupBy"),
                  h.div
                    .class("grid gap-1")
                    .children(
                      (features.groups ?? []).map(({ id }) =>
                        checkbox(
                          `group-by:${id}`,
                          h.props.columns.find((column) => column.id === id)
                            ?.label ?? id,
                          model.groups.includes(id),
                          DataTableMessage.ToggledGroup({ columnId: id }),
                        ),
                      ),
                    ),
                ),
              gallery &&
                menu(
                  "view",
                  copy("view"),
                  (["table", "gallery"] as const).map((view) =>
                    button(copy(view), DataTableMessage.ClickedView({ view }))
                      .key(view)
                      .attr(
                        "aria-pressed",
                        view === model.view ? "true" : "false",
                      ),
                  ),
                ),
              features.exportName &&
                actionMenu(
                  "export",
                  copy("export"),
                  (["csv", "json"] as const).map((format) => ({
                    value: format,
                    label: format.toUpperCase(),
                    message: DataTableMessage.ClickedExport({ format }),
                  })),
                ),
              features.selection &&
                model.view === "gallery" &&
                rows.length > 0 &&
                checkbox(
                  "select-page",
                  copy("selectPage"),
                  rows.every(({ id }) => model.selected.includes(id)),
                  DataTableMessage.ToggledPage(),
                ),
              model.selected.length > 0 &&
                h.output(format.format(model.selected.length)),
              (features.bulkActions ?? [])
                .filter(({ id }) =>
                  h.props.rows.some(
                    ({ id: rowId, hiddenActions }) =>
                      model.selected.includes(rowId) &&
                      !hiddenActions?.includes(id),
                  ),
                )
                .map((action) =>
                  button(
                    `${labels.actions}: ${action.label}`,
                    DataTableMessage.ClickedBulkAction({ actionId: action.id }),
                  ).key(action.id),
                ),
            ),
        ),
      features?.loading
        ? h.p.attr("role", "status").children(copy("loading"))
        : model.view === "gallery" && gallery
          ? groups.length
            ? h.div.class("grid gap-3").children(groups.map(galleryGroup))
            : rows.length
              ? galleryRows(rows)
              : h.p(labels.empty)
          : renderTable(),
      pageCount > 1 &&
        h.nav
          .attr("aria-label", labels.pagination)
          .class("flex items-center justify-end gap-2")
          .children(
            Button(h, {
              props: { disabled: page === 0 },
              onPress: DataTableMessage.ClickedPreviousPage(),
            })
              .class("btn")
              .attr("data-variant", "outline")
              .children(labels.previous),
            h.output(
              `${format.format(page + 1)} / ${format.format(pageCount)}`,
            ),
            Button(h, {
              props: { disabled: page === pageCount - 1 },
              onPress: DataTableMessage.ClickedNextPage(),
            })
              .class("btn")
              .attr("data-variant", "outline")
              .children(labels.next),
          ),
    );
  },
});
