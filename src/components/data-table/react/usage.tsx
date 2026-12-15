import {
  DataTable,
  type DataTableColDef,
} from "@krak-stack/registry/data-table/react";
import { Archive, CircleCheck } from "lucide-react";

type Asset = { id: string; name: string; amount: number; status: string };

const columns: DataTableColDef<Asset>[] = [
  { field: "name", headerName: "Name" },
  {
    field: "status",
    headerName: "Status",
    type: "text",
    display: "badge",
    typeOptions: {
      options: [
        {
          value: "active",
          label: "Active",
          variant: "success",
          icon: <CircleCheck />,
        },
        {
          value: "archived",
          label: "Archived",
          variant: "muted",
          icon: <Archive />,
        },
      ],
    },
  },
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
