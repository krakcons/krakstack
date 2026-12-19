import { useState } from "react";
import { getLocale } from "@/paraglide/runtime";
import {
  initialPreviewFilters,
  filterPreviewExamples,
  previewFields,
  updatePreviewFilters,
} from "../index.preview";
import { FilterButton } from "./index";

const Example = ({ iconOnly }: { iconOnly: boolean }) => {
  const [filters, setFilters] = useState(iconOnly ? [] : initialPreviewFilters);
  const locale = getLocale();
  return (
    <FilterButton
      locale={locale}
      iconOnly={iconOnly}
      fields={previewFields(locale)}
      filters={filters}
      onChange={(id, filter) =>
        setFilters((current) => updatePreviewFilters(current, id, filter))
      }
      onClear={() => setFilters([])}
    />
  );
};

export const Preview = () => (
  <div className="flex flex-wrap items-start gap-8">
    {filterPreviewExamples(getLocale()).map(({ key, label, iconOnly }) => (
      <section key={key} className="grid justify-items-start gap-2">
        <p className="text-muted-foreground text-sm">{label}</p>
        <Example iconOnly={iconOnly} />
      </section>
    ))}
  </div>
);
