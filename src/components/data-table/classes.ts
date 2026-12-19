import type {
  DataTableColumn,
  DataTableReferenceImageVariant,
  TableClassesOverrides,
} from "./schema";

export const tableListEntryClasses = {
  menuItem: "min-h-0 px-2 py-1.5 text-sm leading-5",
  detail: "flex min-w-0 flex-1 items-center gap-2 text-left",
  avatar:
    "bg-secondary text-secondary-foreground flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full",
  image: "size-full object-cover",
} as const;

export const booleanCellControl =
  "flex min-h-16 w-full items-center justify-start px-2 in-[[data-slot=table-cell]]:absolute in-[[data-slot=table-cell]]:inset-0 in-[[data-slot=table-cell]]:min-h-0 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-ring";
const cellTriggerFocus =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

// Sticky regions must stay opaque when rows or columns scroll underneath.
export const tableSurfaceContext =
  "in-[[role=dialog]]:[--data-table-dialog-surface:var(--popover)]";
export const tableSearchClearClass =
  "absolute inset-y-0 end-1 my-auto size-7 rounded-md p-0 [&_svg]:size-4";
export const tableEmptyClasses = {
  viewport: "sticky start-0 w-[100cqw] max-w-full",
  root: "flex min-h-48 w-full flex-col items-center justify-center gap-3 px-4 py-6 text-center whitespace-normal",
  icon: "grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground",
  title: "text-sm font-medium text-foreground",
  description: "mt-1 text-sm text-muted-foreground",
} as const;
export const tableErrorIconClass =
  "grid size-10 shrink-0 place-items-center rounded-lg bg-destructive/10 text-destructive";
export const tableAppliedFilterIconClass = "shrink-0 text-primary!";
export const tableLoadingClasses = {
  row: "pointer-events-none [&:not(:last-child)>td]:border-b",
  parts: "min-w-0 overflow-hidden motion-safe:animate-pulse",
  shape: "block bg-muted",
  groupLabel: "min-w-0 truncate text-sm font-medium",
  groupPlaceholder: "h-3 w-28 max-w-full rounded-md",
  countPlaceholder:
    "block size-5 shrink-0 rounded-full bg-muted motion-safe:animate-pulse",
  actionIcon: "size-4 text-muted-foreground/60 motion-safe:animate-pulse",
} as const;
export const tableActionSlotClass = "grid size-8 shrink-0 place-items-center";

const loadingBars = (...widths: string[]) =>
  widths.map((width) => [`h-3 rounded-md ${width}`]);
const loadingPills = (...widths: string[]) =>
  widths.map((width) => `h-5 rounded-full ${width}`);
const loadingReference = (avatar?: string) =>
  [
    ["w-24", "w-16"],
    ["w-16", "w-12"],
    ["w-28", "w-20"],
  ].map(([label, description]) => [
    ...(avatar ? [`row-span-2 self-center ${avatar}`] : []),
    `h-3 max-w-full self-end rounded-md ${label}`,
    `h-2 max-w-full self-start rounded-md ${description}`,
  ]);
const loadingAvatar = "size-8 shrink-0 rounded-full";
const loadingStackedAvatar = `-ms-2.5 ring-1 ring-background ${loadingAvatar}`;

const tableLoadingShapes = {
  text: loadingBars("w-3/4 max-w-40", "w-1/2 max-w-28", "w-5/6 max-w-48"),
  number: loadingBars("w-10", "w-7", "w-14"),
  date: loadingBars("w-20", "w-[4.5rem]", "w-[5.5rem]"),
  dateTime: loadingBars("w-32", "w-28", "w-36"),
  boolean: [["size-4 shrink-0 rounded-sm"]],
  reference: loadingReference(loadingAvatar),
  squareReference: loadingReference("size-8 shrink-0 rounded-md"),
  textReference: loadingReference(),
  badge: loadingPills("w-16", "w-12", "w-20").map((pill) => [pill]),
  list: loadingBars("w-2/3 max-w-32", "w-1/3 max-w-20", "w-5/6 max-w-40"),
  listBadge: [
    loadingPills("w-14", "w-10"),
    loadingPills("w-12"),
    loadingPills("w-10", "w-16", "w-8"),
  ],
  listIcon: [
    [loadingAvatar, loadingStackedAvatar],
    [loadingAvatar],
    [loadingAvatar, loadingStackedAvatar, loadingStackedAvatar],
  ],
  drag: [["h-4 w-2 rounded-sm"]],
} as const;

export type TableLoadingShape = keyof typeof tableLoadingShapes;

export const tableLoadingLayout = (shape: TableLoadingShape) =>
  shape === "reference" || shape === "squareReference"
    ? "grid grid-cols-[auto_minmax(0,1fr)] grid-rows-2 gap-x-2 gap-y-1"
    : shape === "textReference"
      ? "grid gap-y-1"
      : "flex items-center gap-1.5";

export const tableLoadingParts = (shape: TableLoadingShape, offset: number) => {
  const variants = tableLoadingShapes[shape];
  return variants[offset % variants.length] ?? [];
};

export const tableLoadingColumnShape = (
  type?: DataTableColumn["type"],
  display?: "list" | "icon" | "badge",
  imageVariant?: DataTableReferenceImageVariant,
): TableLoadingShape => {
  switch (type) {
    case "text":
      return display === "badge" ? "badge" : "text";
    case "reference":
      return imageVariant === "none"
        ? "textReference"
        : imageVariant === "square"
          ? "squareReference"
          : "reference";
    case "list":
      return display === "badge"
        ? "listBadge"
        : display === "icon"
          ? "listIcon"
          : "list";
    default:
      return type ?? "text";
  }
};
const tableSurface =
  "bg-[color:var(--data-table-surface,var(--data-table-dialog-surface,var(--background)))]";

// List badge icons can sit inside a button that sizes all descendant SVGs.
export const tableBadgeIconClass = "inline-flex shrink-0 [&_svg]:size-[12px]!";

export const tableBadgeTones = {
  success:
    "border-emerald-200 bg-emerald-100 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-200",
  info: "border-blue-200 bg-blue-100 text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/50 dark:text-blue-200",
  muted: "border-muted bg-muted text-muted-foreground dark:bg-muted/50",
};

export const tableClasses = {
  viewport: "",
  selectionCell: "w-10 p-0 align-middle",
  selectionCenter: "grid place-items-center",
  count:
    "inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-secondary px-1.5 py-0.5 text-xs font-medium tabular-nums text-secondary-foreground",
  selectedTrigger:
    "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
  toolbar: "flex min-w-0 shrink-0 flex-wrap items-center gap-2",
  toolbarSearch: "relative min-w-0 flex-[1_1_12rem]",
  toolbarMenus: "flex w-max min-w-0 max-w-full flex-wrap items-center gap-2",
  menubar:
    "h-auto min-h-9 w-full flex-wrap justify-start border border-input bg-transparent py-0.5",
  cell: "overflow-hidden",
  cellContent: "min-w-0 wrap-anywhere",
  actionTrigger: `size-8 ${cellTriggerFocus}`,
  actionsCell: `sticky right-0 z-20 w-10 min-w-10 cursor-default p-0 transition-colors ${tableSurface} group-hover/row:bg-[color-mix(in_oklab,var(--muted)_50%,var(--data-table-surface,var(--data-table-dialog-surface,var(--background))))]`,
  actionsAlign: "flex min-h-12 items-center justify-end pe-1",
  row: "h-16 [&:where(:has(+tr[data-table-row]))>td]:border-b",
  header: "relative h-12 p-0",
  stickyHeader: `sticky top-0 z-30 ${tableSurface}`,
  stickyHeaderRule:
    "after:border-border after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:border-b",
  headerTrigger: `absolute inset-0 h-full w-full min-w-0 justify-start rounded-none px-2 pe-4 ${cellTriggerFocus}`,
  resizeHandle:
    "absolute inset-y-0 right-0 z-10 w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-3 after:right-0 after:w-px after:bg-border hover:after:w-0.5 hover:after:bg-primary/60 focus-visible:after:w-0.5 focus-visible:after:bg-ring",
  relationshipCell:
    "grid min-h-16 in-[[data-slot=table-cell]]:absolute in-[[data-slot=table-cell]]:inset-0 in-[[data-slot=table-cell]]:min-h-0",
  relationshipTrigger: `h-full w-full min-w-0 justify-between rounded-none px-2 text-start ${cellTriggerFocus}`,
  reference: "flex min-w-0 items-center gap-2",
  referenceAvatar:
    "relative grid size-8 shrink-0 place-items-center overflow-hidden bg-muted text-xs font-medium",
  referenceText: "flex min-w-0 flex-col leading-tight",
  group: "bg-muted/40 hover:bg-accent!",
  groupContent: "flex min-w-0 items-center gap-2 py-2 pe-1 ps-2",
  groupSticky: "sticky start-0 w-[100cqw] max-w-full",
  groupTrigger:
    "flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-start font-medium",
  referenceName: "truncate font-medium",
  referenceDescription: "text-muted-foreground truncate text-xs",
} as const;

export const tableFooterClass = `${tableSurface} sticky bottom-0 z-30 shrink-0 border-t py-2`;
export const tableResultsFooterClass = `${tableFooterClass} text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 px-2 text-sm`;

export const resolveTableClasses = (overrides?: TableClassesOverrides) => ({
  ...tableClasses,
  ...overrides,
});
