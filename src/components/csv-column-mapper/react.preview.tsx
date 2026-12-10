import { useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { CsvColumnMapper, type CsvColumnMapping } from "./react";

export const Preview = () => {
  const [mapping, setMapping] = useState<CsvColumnMapping<"email" | "name">>({
    hasHeader: true,
    columns: { email: 1 },
  });

  return (
    <CsvColumnMapper
      locale={getLocale()}
      sourceColumns={[
        { header: m.kraksend_contacts_name(), sample: "Sam Lee" },
        { header: m.new_components_email(), sample: "sam@example.org" },
      ]}
      fields={[
        { id: "email", label: m.new_components_email(), required: true },
        { id: "name", label: m.kraksend_contacts_name() },
      ]}
      value={mapping}
      onValueChange={setMapping}
    />
  );
};
