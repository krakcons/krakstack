import { useState } from "react";
import {
  VirtualizedCombobox,
  type VirtualizedComboboxOption,
} from "@krak-stack/registry/virtualized-combobox/react";

export const CitySelect = ({
  cities,
}: {
  cities: readonly VirtualizedComboboxOption[];
}) => {
  const [value, setValue] = useState<VirtualizedComboboxOption | null>(null);

  return (
    <VirtualizedCombobox
      ariaLabel="Select a city"
      emptyLabel="No cities found."
      items={cities}
      onValueChange={setValue}
      placeholder="Select a city"
      value={value}
    />
  );
};
