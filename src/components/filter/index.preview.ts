import * as m from "@/paraglide/messages";
import type { Locale } from "@/paraglide/runtime";
import type { ColumnFilter, FilterField } from "./schema";

export const previewFields = (locale: Locale): readonly FilterField[] => [
  {
    id: "title",
    label: m.filter_button_demo_title({}, { locale }),
    kind: "text",
  },
  {
    id: "priority",
    label: m.filter_button_demo_priority({}, { locale }),
    kind: "values",
    options: [
      { value: "high", label: m.filter_button_demo_high({}, { locale }) },
      { value: "normal", label: m.filter_button_demo_normal({}, { locale }) },
    ],
  },
];

export const initialPreviewFilters: readonly ColumnFilter[] = [
  { id: "priority", kind: "values", values: ["high"] },
];

export const filterPreviewExamples = (locale: Locale) => [
  {
    key: "label",
    label: m.button_demo_with_label({}, { locale }),
    iconOnly: false,
  },
  {
    key: "icon",
    label: m.button_demo_icon_only({}, { locale }),
    iconOnly: true,
  },
];

export const updatePreviewFilters = (
  filters: readonly ColumnFilter[],
  id: string,
  filter: ColumnFilter | null,
) => {
  const remaining = filters.filter((current) => current.id !== id);
  return filter ? [...remaining, filter] : remaining;
};
