import { Schema } from "effect";
import type { DataTableAction, DataTableColumn } from "./schema";
import type { DataTableEdit } from "./index";

export const previewPageSizes = [20, 50, 100] as const;

export const previewPeople = [
  { value: "ada", label: "Ada" },
  { value: "grace", label: "Grace" },
  { value: "hedy", label: "Hedy" },
] as const;

export const PreviewRow = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  enabled: Schema.Boolean,
  members: Schema.Array(Schema.String),
  updated: Schema.String,
}).annotate({ identifier: "DataTablePreviewRow" });

export type PreviewRow = typeof PreviewRow.Type;

export const previewRows: readonly PreviewRow[] = [
  {
    id: "registry",
    title: "Registry",
    enabled: false,
    members: ["ada"],
    updated: "2026-12-03",
  },
  {
    id: "docs",
    title: "Documentation",
    enabled: true,
    members: ["grace"],
    updated: "2026-11-29",
  },
  {
    id: "forms",
    title: "Forms",
    enabled: true,
    members: ["hedy"],
    updated: "2026-11-30",
  },
];

const labels = {
  en: {
    title: "Manage projects",
    description:
      "Search, sort, and select projects, toggle their status, manage members, or archive a selection.",
    project: "Project",
    enabled: "Active",
    members: "Members",
    updated: "Updated",
    manage: "Manage members",
    archive: "Archive",
    archiveSelected: "Archive selected",
  },
  fr: {
    title: "Gérer les projets",
    description:
      "Recherchez, triez et sélectionnez les projets, modifiez leur statut ou leurs membres, ou archivez la sélection.",
    project: "Projet",
    enabled: "Actif",
    members: "Membres",
    updated: "Mis à jour",
    manage: "Gérer les membres",
    archive: "Archiver",
    archiveSelected: "Archiver la sélection",
  },
};

export const previewLabels = (locale: string) =>
  locale === "fr" ? labels.fr : labels.en;

export const PreviewTableState = Schema.Literals([
  "ready",
  "loading",
  "empty",
  "error",
  "refreshing",
  "retrying",
]).annotate({ identifier: "DataTablePreviewState" });
export type PreviewTableState = typeof PreviewTableState.Type;

export const previewRefreshDelay = "1500 millis";

export const isPreviewRefreshPending = (mode: PreviewTableState) =>
  mode === "refreshing" || mode === "retrying";

export const beginPreviewRefresh = (
  mode: PreviewTableState,
): PreviewTableState => {
  switch (mode) {
    case "ready":
      return "refreshing";
    case "empty":
    case "error":
      return "retrying";
    default:
      return mode;
  }
};

export const togglePreviewTableState = (
  current: PreviewTableState,
  target: "loading" | "empty" | "error",
): PreviewTableState =>
  isPreviewRefreshPending(current)
    ? current
    : current === target
      ? "ready"
      : target;

export const previewColumns = (
  copy: ReturnType<typeof previewLabels>,
): readonly DataTableColumn[] => [
  { id: "title", headerName: copy.project, type: "text" },
  { id: "enabled", headerName: copy.enabled, type: "boolean", editable: true },
  {
    id: "members",
    headerName: copy.members,
    type: "list",
    options: previewPeople,
    allowRemove: true,
    manageLabel: copy.manage,
  },
  { id: "updated", headerName: copy.updated, type: "date" },
];

export const previewActions = (copy: ReturnType<typeof previewLabels>) =>
  ({
    row: { id: "archive", name: copy.archive, variant: "destructive" },
    bulk: { id: "archive", name: copy.archiveSelected, variant: "destructive" },
  }) satisfies Record<string, DataTableAction>;

export const projectMembers = (members: readonly string[]) =>
  previewPeople.filter(({ value }) => members.includes(value));

export const editPreviewRows = (
  rows: readonly PreviewRow[],
  rowId: string,
  edit: typeof DataTableEdit.Type,
) =>
  rows.map((row) => {
    if (row.id !== rowId) return row;
    switch (edit._tag) {
      case "SetBoolean":
        return { ...row, enabled: edit.value };
      case "AddItem":
        return {
          ...row,
          members: Array.from(new Set([...row.members, edit.itemId])),
        };
      case "RemoveItem":
        return {
          ...row,
          members: row.members.filter((id) => id !== edit.itemId),
        };
    }
  });

export const archivePreviewRows = (
  rows: readonly PreviewRow[],
  ids: readonly string[],
) => rows.filter(({ id }) => !ids.includes(id));
