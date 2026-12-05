import {
  AssetTable,
  type AssetTableProps,
} from "@krak-stack/assets/asset-table/react";

export const FileLibrary = ({
  assets,
  status,
  onReplace,
  onDelete,
  onDeleteSelected,
}: AssetTableProps) => (
  <AssetTable
    assets={assets}
    status={status}
    onReplace={onReplace}
    onDelete={onDelete}
    onDeleteSelected={onDeleteSelected}
  />
);

export const Example = () => (
  <FileLibrary
    assets={[
      {
        id: "logo",
        name: "Logo.png",
        mimeType: "image/png",
        byteSize: 8400,
        createdAt: new Date("2026-12-05"),
        updatedAt: new Date("2026-12-05"),
        url: "/logo192.png",
      },
    ]}
  />
);
