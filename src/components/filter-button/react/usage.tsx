import { useState } from "react";
import {
  FilterButton,
  type FilterField,
} from "@krak-stack/registry/filter-button/react";
import type { ColumnFilter } from "@krak-stack/registry/filter-button/schema";

export const ListFilters = ({ fields }: { fields: readonly FilterField[] }) => {
  const [filters, setFilters] = useState<readonly ColumnFilter[]>([]);
  return (
    <FilterButton
      fields={fields}
      filters={filters}
      onChange={(id, filter) =>
        setFilters((current) => [
          ...current.filter((item) => item.id !== id),
          ...(filter ? [filter] : []),
        ])
      }
      onClear={() => setFilters([])}
    />
  );
};
