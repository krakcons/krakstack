import { useState } from "react";
import {
  CsvColumnMapper,
  type CsvColumnMapping,
  type CsvSourceColumn,
} from "@krak-stack/registry/csv-column-mapper/react";

export const MapContacts = ({
  sourceColumns,
}: {
  sourceColumns: readonly CsvSourceColumn[];
}) => {
  const [mapping, setMapping] = useState<CsvColumnMapping<"email" | "name">>({
    hasHeader: true,
    columns: {},
  });

  return (
    <CsvColumnMapper
      sourceColumns={sourceColumns}
      fields={[
        { id: "email", label: "Email", required: true },
        { id: "name", label: "Name" },
      ]}
      value={mapping}
      onValueChange={setMapping}
    />
  );
};
