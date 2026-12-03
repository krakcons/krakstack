import { m } from "@/paraglide/messages";
import type { VirtualizedComboboxOption } from "./schema";

export const previewCities = (): readonly VirtualizedComboboxOption[] =>
  Array.from({ length: 1_000 }, (_, index) => ({
    value: `city-${index + 1}`,
    label: m.virtualized_combobox_preview_city({ number: index + 1 }),
  }));

export const previewExamples = () => {
  const items = previewCities();
  const emptyLabel = m.virtualized_combobox_preview_empty();
  return [
    {
      key: "single",
      title: m.virtualized_combobox_preview_single_title(),
      description: m.virtualized_combobox_preview_description(),
      props: {
        multiple: false,
        ariaLabel: m.virtualized_combobox_preview_single_label(),
        placeholder: m.virtualized_combobox_preview_single_placeholder(),
        emptyLabel,
        items,
      },
    },
    {
      key: "multiple",
      title: m.virtualized_combobox_preview_multiple_title(),
      description: m.virtualized_combobox_preview_multiple_description(),
      props: {
        multiple: true,
        ariaLabel: m.virtualized_combobox_preview_multiple_label(),
        placeholder: m.virtualized_combobox_preview_multiple_placeholder(),
        emptyLabel,
        items,
      },
    },
  ] as const;
};
