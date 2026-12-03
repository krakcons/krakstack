import {
  DataTable,
  type DataTableColDef,
} from "@krak-stack/registry/data-table/react";

type Asset = { id: string; name: string; amount: number };

const columns: DataTableColDef<Asset>[] = [
  { field: "name", headerName: "Name" },
  {
    field: "amount",
    headerName: "Amount",
    type: "number",
    typeOptions: { style: "currency", currency: "CAD" },
  },
];

export const AssetTable = ({ assets }: { assets: Asset[] }) => (
  <DataTable
    columnDefs={columns}
    features={{ search: true, pagination: { mode: "client" } }}
    getRowId={(asset) => asset.id}
    rowData={assets}
  />
);
