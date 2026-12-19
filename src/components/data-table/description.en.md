# Data Table

## Overview

`DataTable` is a typed React table with search, sorting, pagination, selection, actions, grouping, gallery view, export, column sizing, and row reordering.

### Effect UI HTML

HTML takes schema-backed columns and rows: use stable column and row IDs, a readable row `label`, and a `cells` record keyed by column ID. It renders text, numbers, booleans, lists, references with optional secondary text and images, and dates and timestamps. Use `YYYY-MM-DD` for calendar dates, or a timezone-qualified ISO string or epoch milliseconds for timestamps. Mark a boolean column `editable` to toggle it. Supply list `options` to add items and `allowRemove` to remove them; use `disabledColumnIds` on individual rows to disable edits.

The host owns rows and selection. Apply `SelectionChanged` to `selection.selectedRowIds`; the header checkbox changes only the selectable rows on the current filtered page. `CellEditRequested` includes the row ID, column ID, and `SetBoolean`, `AddItem`, or `RemoveItem` payload. `RowActionRequested` and `BulkActionRequested` carry action IDs and the targeted row IDs. Set a row’s `primaryActionId` to an enabled action to make its non-interactive cells clickable and expose a keyboard-accessible action button. Handle persistence and confirmation in your app, then pass updated rows.

Set `cellRenderer` on a column in `columnDefs`, as in React. In Effect UI HTML the callback receives the HTML helper and `{ value, row, column }`, and can return markup or a child component. Return `undefined` to use the default renderer. Custom cells handle their own interactions; searching, sorting, filtering, and export still use the original cell value.

The bulk-action menu counts and targets only selected rows supplied in `rowData`. In server mode, this means selected rows on the fetched page; off-page selections are preserved but not included in bulk actions.

Like React, HTML accepts `initialState` for local query defaults, or `state` for a host-controlled query. Handle `StateChanged` to apply a new page, page size, search, sort, or filter. The existing `sort`, `sortMode`, and `SortChanged` remain available for sorting-only integrations.

Search, sorting, filters, and column visibility are on by default. Disable those controls via `features` or opt out on individual columns with `searchable`, `sortable`, `filterable`, and `hideable`. Set `features.pagination` to `{ mode: "client" }` to page through the filtered, sorted results, or `{ mode: "server", rowCount }` to render a fetched page unchanged. In server mode, handle `StateChanged` in the host and supply the fetched rows and total; the table does not fetch anything itself.

If the server total makes the current page invalid, the table emits `StateChanged` for the last valid page.

Filter text and reference columns by text, numbers by range, dates and timestamps by UTC day, booleans by value, and lists by item. Filters on different columns must all match; within a list filter, any selected item can match. Client search and filters run before pagination.

To sort, filter, or export parts of a combined column independently, declare its `fields` and supply their values in `cells` under `columnId.fieldId`. Keep the displayed value under `columnId`. Logical fields do not add visible columns. Enable `rowActivation` and handle `RowActivated` for a row's primary interaction without invoking a separate row action.

Both platforms show **Manage projects** and **Kitchen sink**. Use the Kitchen sink toggles to preview loading, empty, and error states. Select **Refresh** to see the current rows stay visible during a short simulated update. In the error state, select **Try again** to restore the rows without clearing your search. When no rows match and column filters are active, select **Clear all filters** in the results area to remove them without clearing your search.

In HTML, enable `features.grouping`, `features.gallery`, `features.export`, or `features.reordering` to add those controls. Provide group membership in each row’s `groups` record. Apply `RowsReordered` and `GroupMoveRequested` in the host; the table never mutates the supplied rows. List columns can expose `itemActions`, which emit `ItemActionRequested`.

Set `status.loading` while fetching rows. With no rows to display, the table shows three skeleton rows by default; set `status.estimatedRows` when you have a better estimate. Keep passing existing `rowData` during a refresh to keep those rows visible. When enabled, the **Refresh** button shows a spinner while loading. In HTML, set `features.rowActions: true` to reserve the actions column before the rows arrive.

An empty table uses localized text by default. Set `status.emptyDescription` to customize its description or pass `""` to hide it. To replace the decorative icon, pass `status.emptyIcon` as a React node or an Effect UI HTML icon renderer; `null` hides the icon. Place an action below the message with `status.emptyContent` in React, or pass `slots: { emptyContent: ... }` with `props.status.showEmptyContent: true` in HTML. These additions are not shown when a search or filter returns no matches.

CSV, JSON, PDF, and XLSX downloads respect filtering, sorting, and column visibility. Set `scope: "currentPage"` to export only the current page, or supply application-owned `actions` and handle `ExportRequested`. Flat HTML tables window large row sets in their scroll container. Resize a column by dragging its handle or using the arrow keys when the handle is focused.

Set the active locale once with `KrakstackProvider`; pass `locale` directly only when a component needs an override. Message overrides are keyed by arbitrary locale strings, so additional languages can be supplied with `messages={{ es: { ... } }}`. Exact locale keys such as `es-MX` take precedence over base keys such as `es`; English is the final fallback.

Its public state matches `ListQueryType`, so decoded TanStack Router search state can be shared directly with the table and an Effect Atom request. React and HTML share the Effect UI model and persist column visibility, sizing, grouping, and view preferences in browser storage. The toolbar uses the standalone Filter and View controls. View groups sorting, grouping, layout, and column visibility.

## Detailed example

```tsx
<DataTable
  columnDefs={columns}
  features={{
    search: true,
    pagination: { mode: "client" },
    selection: { onSelectionChange: setSelectedAssets },
  }}
  getRowId={(asset) => asset.id}
  rowData={assets}
/>
```

Use `field` for a row property, or combine `colId` with `valueGetter` for a derived value. `cellRenderer` replaces the built-in cell UI. Supply stable row IDs when using selection, grouping, or reordering.

## Types

Columns without `type` render their value as text. Built-in column types add formatting, sorting, search, export, and editing behavior:

- `number` — localized decimal, percentage, or currency formatting. Values are left-aligned and sorted numerically.
- `boolean` — a checkbox cell. Add `onChange` for controlled editing; otherwise it remains read-only.
- `text` with `display: "badge"` — a read-only badge for a single string value, available in React and Effect UI HTML.
- `date` — localized calendar dates, including `YYYY-MM-DD` values that should not shift across timezones.
- `dateTime` — localized instants from `Date`, epoch milliseconds, or ISO timestamps with an explicit timezone.
- `reference` — a combined label, secondary text, and optional image for one related entity.
- `list` — labels or avatar-style icons for collections and editable relationships.

Invalid or missing typed values use `emptyLabel`. Number, boolean, and date types support null ordering and raw or formatted export. `valueFormatter`, `cellRenderer`, and `comparator` override built-in behavior.

List columns use `display: "list"` for comma-separated labels or `display: "icon"` for images, custom icons, or initials. `visibleCount` controls the passive `+N` summary. Overflow and item actions open from the full-cell chevron menu.

Provide `getOptions`, `manageLabel`, and `onAdd` and/or `onRemove` to make a list editable. “Add item…” opens a searchable submenu; Remove appears under each selected item. Both operations keep the shared menu open. The caller owns persistence and row-data reconciliation.

### Column Example

For a badge column, set `type: "text", display: "badge"` and optionally pass
`typeOptions: { options: [{ value: "active", label: "Active", variant: "success" }] }`.
Available variants are `default`, `secondary`, `outline`, `destructive`, `success`,
`info`, and `muted`. To show a leading icon, pass a React node as `icon` in React
or an icon renderer such as `CircleCheck` from `@krak-stack/registry/lucide-effect` in HTML.
Unconfigured values use their original text in a secondary badge; empty values
show a dash. Search matches both labels and values. The filter menu shows labels,
but stores values in the query. Sorting and export also use the original values.

```tsx
const columns = [
  {
    field: "name",
    headerName: labels.name,
    width: 240,
  },
  {
    field: "amount",
    headerName: labels.amount,
    type: "number",
    typeOptions: { style: "currency", currency: "CAD" },
  },
  {
    field: "enabled",
    headerName: labels.enabled,
    type: "boolean",
    typeOptions: {
      getAriaLabel: (row) => labels.toggleEnabled(row.name),
      onChange: ({ value, row }) => updateEnabled(row.id, value),
    },
  },
  {
    field: "createdAt",
    headerName: labels.createdAt,
    type: "dateTime",
    typeOptions: { timeZone: "America/Toronto" },
  },
  {
    field: "members",
    headerName: labels.members,
    type: "list",
    typeOptions: {
      display: "list",
      emptyLabel: labels.noMembers,
      manageLabel: labels.manageMembers,
      getItems: (row) => row.members,
      getOptions: () => availableMembers,
      onAdd: ({ value, row }) => addMember(row.id, value),
      onRemove: ({ value, row }) => removeMember(row.id, value),
    },
  },
] satisfies DataTableColDef<Organization>[];
```

### Logical Fields in a Combined Column

Define `fields` when one visual column contains multiple independently sortable or exportable values. This works with any column type; it does not add visual columns or change the cell renderer.

```tsx
{
  colId: "learner",
  headerName: labels.learner,
  type: "reference",
  typeOptions: {
    getItem: (row) => ({
      label: row.name || row.email,
      description: row.name ? row.email : undefined,
    }),
  },
  fields: [
    { id: "name", headerName: labels.name, valueGetter: ({ data }) => data.name ?? "" },
    { id: "email", headerName: labels.email, valueGetter: ({ data }) => data.email },
  ],
}
```

The column header offers Name and Email submenus; the toolbar sort menu identifies both by their parent column. URL sort state uses stable namespaced IDs such as `{ id: "learner.email", direction: "asc" }`. CSV exports separate labeled fields, while JSON uses `learner.name` and `learner.email` keys. Field IDs must be nonempty and unique across the table after namespacing.

Fields share their getters, optional `type`/`typeOptions`, and custom `comparator` across search, sort, and export. Search uses the logical field values instead of the combined display value. Set a field's `searchable`, `sortable`, or `export` option to false to opt out of that operation. Parent `searchable: false` or `sortable: false` disables the operation for all its fields. Hiding the parent column excludes all its fields from export. Server-side sorting must recognize the namespaced IDs in the application's API.

### Actions Example

```tsx
const rowActions = [
  {
    name: labels.edit,
    icon: <Pencil />,
    onClick: (row) => openEditor(row.id),
  },
  {
    name: labels.archive,
    icon: <Archive />,
    variant: "destructive",
    visible: (row) => row.status !== "archived",
    onClick: (row) => archive(row.id),
  },
] satisfies DataTableRowAction<Asset>[];

<DataTable
  columnDefs={columns}
  features={{ rowActions: { items: rowActions } }}
  getRowId={(row) => row.id}
  rowData={assets}
/>;
```

List `itemActions` use the same action shape and receive `{ item, row }`. Table-level row actions remain in the sticky actions column. Confirm destructive or sensitive operations in the action handler.

## State

Pass decoded `ListQueryStandard` route search to `state`, then navigate with `onStateChange`. Use `initialState` when route search only supplies mount-time defaults.

```tsx
<DataTable
  columnDefs={columns}
  rowData={rows}
  state={Route.useSearch()}
  onStateChange={(next) => void navigate({ replace: true, search: next })}
/>
```

Client pagination processes `rowData` locally. Server pagination requires `rowCount`; fetching and page reconciliation remain caller-owned.

## Export

Enable built-in CSV, JSON, PDF, and XLSX downloads with `features={{ export: { baseName: "assets" } }}`. By default, all formats export the filtered rows already supplied in `rowData`, in the current sort order, across client-side pages. Use `scope: "currentPage"` to export only the current page. Explicit `scope: "filteredRows"` remains supported but is no longer necessary. Exports include visible columns, expand logical fields, and respect typed column export formatting. No additional server pages are fetched.

### App-Provided Export Actions

Use optional `actions` for full-result server exports or other application-owned formats. Each action has a stable `id`, localized `label`, optional `icon` and `disabled`, and an `onExport: () => void | Promise<void>` callback. Return the promise so the table can show busy state and prevent overlapping exports. No requests are made automatically.

```tsx
<DataTable
  columnDefs={columns}
  rowData={page.data}
  features={{
    pagination: { mode: "server", rowCount: page.meta.total },
    export: {
      baseName: "assets",
      builtIn: false,
      actions: [
        {
          id: "all-filtered-csv",
          label: labels.exportAllFiltered,
          onExport: () => exportAllMatching(search),
        },
      ],
      onError: (error, action) => reportExportError(error, action.id),
    },
  }}
/>
```

`exportAllMatching` and `reportExportError` are app-owned functions in this example. The app supplies its current filters and sorting, enforces server authorization, selects permitted fields, applies result limits, and downloads the response. The shared component does not infer API endpoints, fetch pages, or broaden data access.

`builtIn` defaults to true, adding actions alongside the built-in formats. Set it false to offer only app actions. Enabled app actions remain available even when the current page is empty. While an action runs, the export menu is disabled and marked `aria-busy`. Rejections and synchronous failures show a generic English/French alert, invoke optional `onError(error, action)`, and allow retry. Override the alert with locale-keyed `messages.exportFailed`. Custom errors are not displayed verbatim. Export progress and errors are transient and are not saved to local storage.

For non-table views, `downloadCsv(headers, rows, fileName)` and `downloadJson(data, fileName)` remain available.

## Interaction Notes

- Selection and row operations should use stable IDs.
- Grouping, gallery view, and reordering share the same row model.
- Move up and Move down actions provide keyboard-accessible reordering.
- Application-provided labels remain caller-owned; built-in labels can be selected with `locale` and extended through locale-keyed `messages`.
