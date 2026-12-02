import {
  MapMenu,
  MapMenuMode,
  MapMenuPresentation,
  type MapMenuLocation,
} from "@krak-stack/registry/map-menu/react";
import { useState } from "react";

export const LocationPicker = ({
  apiKey,
  confirmed,
  suggestions,
  onSearch,
  onSave,
}: {
  apiKey: string;
  confirmed: MapMenuLocation | null;
  suggestions: MapMenuLocation[];
  onSearch: (query: string) => void;
  onSave: (location: MapMenuLocation) => Promise<void>;
}) => {
  const [input, setInput] = useState(confirmed?.label ?? "");
  const [selected, setSelected] = useState(confirmed);

  return (
    <MapMenu
      presentation={MapMenuPresentation.Inline}
      mode={MapMenuMode.Point}
      apiKey={apiKey}
      input={input}
      selectedLocation={selected}
      suggestions={suggestions}
      onInputChange={(query) => {
        setInput(query);
        onSearch(query);
      }}
      onSelectLocation={(location) => {
        setInput(location.label);
        setSelected(location);
      }}
      onConfirm={({ location }) => onSave(location)}
      onCancel={() => {
        setInput(confirmed?.label ?? "");
        setSelected(confirmed);
      }}
    />
  );
};
