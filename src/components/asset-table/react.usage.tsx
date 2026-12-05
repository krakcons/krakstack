import {
  AssetTable,
  type AssetTableProps,
} from "@krak-stack/registry/asset-table/react";

export const FileLibrary = ({
  assets,
  status,
  onPreview,
  onDownload,
  onReplace,
  onDelete,
  onDeleteSelected,
}: AssetTableProps) => (
  <AssetTable
    assets={assets}
    status={status}
    onPreview={onPreview}
    onDownload={onDownload}
    onReplace={onReplace}
    onDelete={onDelete}
    onDeleteSelected={onDeleteSelected}
  />
);
