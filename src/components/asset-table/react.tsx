"use client";

import {
  Captions,
  Download,
  Eye,
  File,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  DataTable,
  type DataTableColDef,
  type DataTableRowAction,
  type DataTableStatus,
} from "@/components/ui/data-table";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";

export interface AssetTableItem {
  id: string;
  name: string;
  mimeType: string;
  byteSize: number;
  createdAt: Date;
  updatedAt: Date;
}

const defaultMessages = {
  en: {
    id: "ID",
    name: "Name",
    type: "Type",
    size: "Size",
    created: "Created",
    updated: "Updated",
    preview: "Preview",
    download: "Download",
    replace: "Replace",
    delete: "Delete",
    deleteSelected: "Delete selected",
    empty: "No assets found.",
  },
  fr: {
    id: "ID",
    name: "Nom",
    type: "Type",
    size: "Taille",
    created: "Date de création",
    updated: "Dernière modification",
    preview: "Aperçu",
    download: "Télécharger",
    replace: "Remplacer",
    delete: "Supprimer",
    deleteSelected: "Supprimer la sélection",
    empty: "Aucun fichier trouvé.",
  },
};

export interface AssetTableProps<T extends AssetTableItem = AssetTableItem> {
  assets: readonly T[];
  status?: DataTableStatus;
  locale?: string;
  timeZone?: string;
  messages?: Record<string, Partial<typeof defaultMessages.en>>;
  onPreview?: (asset: T) => void;
  onDownload?: (asset: T) => void;
  onReplace?: (asset: T) => void;
  onDelete?: (asset: T) => void;
  onDeleteSelected?: (assets: T[]) => void;
}

const formatBytes = (bytes: number, locale: string) => {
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

const mimeTypeIcon = (mimeType: string) => {
  const type = mimeType.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  if (type.startsWith("image/")) return FileImage;
  if (type.startsWith("video/")) return FileVideo;
  if (type.startsWith("audio/")) return FileAudio;
  if (type === "text/vtt") return Captions;
  if (type === "text/csv" || type.includes("spreadsheet"))
    return FileSpreadsheet;
  if (type === "application/pdf" || type.startsWith("text/")) return FileText;
  return File;
};

export const AssetTable = <T extends AssetTableItem>({
  assets,
  status,
  locale: localeOverride,
  timeZone,
  messages,
  onPreview,
  onDownload,
  onReplace,
  onDelete,
  onDeleteSelected,
}: AssetTableProps<T>) => {
  const locale = useKrakstackLocale(localeOverride);
  const language = locale.split("-")[0] ?? locale;
  const labels = {
    ...(language === "fr" ? defaultMessages.fr : defaultMessages.en),
    ...messages?.[language],
    ...messages?.[locale],
  };
  const dateOptions = {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  } as const;
  const columns: DataTableColDef<T>[] = [
    { colId: "id", valueGetter: ({ data }) => data.id, headerName: labels.id },
    {
      colId: "name",
      valueGetter: ({ data }) => data.name,
      headerName: labels.name,
      cellRenderer: ({ data }) => (
        <span className="font-medium">{data.name}</span>
      ),
    },
    {
      colId: "mimeType",
      valueGetter: ({ data }) => data.mimeType,
      headerName: labels.type,
      type: "text",
      display: "badge",
      typeOptions: {
        options: Array.from(new Set(assets.map(({ mimeType }) => mimeType)))
          .filter(Boolean)
          .map((value) => {
            const Icon = mimeTypeIcon(value);
            return { value, icon: <Icon /> };
          }),
      },
    },
    {
      colId: "byteSize",
      valueGetter: ({ data }) => data.byteSize,
      headerName: labels.size,
      cellRenderer: ({ data }) => formatBytes(data.byteSize, locale),
    },
    {
      colId: "createdAt",
      valueGetter: ({ data }) => data.createdAt,
      headerName: labels.created,
      type: "dateTime",
      typeOptions: dateOptions,
    },
    {
      colId: "updatedAt",
      valueGetter: ({ data }) => data.updatedAt,
      headerName: labels.updated,
      type: "dateTime",
      typeOptions: dateOptions,
    },
  ];
  const actions: DataTableRowAction<T>[] = [];
  if (onPreview)
    actions.push({
      id: "preview",
      name: labels.preview,
      icon: <Eye />,
      onClick: onPreview,
    });
  if (onDownload)
    actions.push({
      id: "download",
      name: labels.download,
      icon: <Download />,
      onClick: onDownload,
    });
  if (onReplace)
    actions.push({
      id: "replace",
      name: labels.replace,
      icon: <RefreshCw />,
      onClick: onReplace,
    });
  if (onDelete)
    actions.push({
      id: "delete",
      name: labels.delete,
      icon: <Trash2 />,
      variant: "destructive",
      onClick: onDelete,
    });

  return (
    <DataTable
      columnDefs={columns}
      rowData={assets}
      getRowId={(asset) => asset.id}
      initialState={{ columnVisibility: { id: false } }}
      locale={locale}
      status={{ empty: labels.empty, ...status }}
      features={{
        gallery: false,
        search: true,
        sorting: true,
        pagination: { mode: "client" },
        columnVisibility: true,
        export: { baseName: "assets" },
        rowActions: actions.length > 0 ? { items: actions } : false,
        selection: onDeleteSelected
          ? {
              bulkActions: {
                items: [
                  {
                    id: "delete",
                    name: labels.deleteSelected,
                    icon: <Trash2 />,
                    variant: "destructive",
                    onClick: onDeleteSelected,
                  },
                ],
              },
            }
          : false,
      }}
    />
  );
};
