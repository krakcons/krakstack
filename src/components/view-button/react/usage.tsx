import { useState } from "react";
import {
  ViewButton,
  type ViewSettings,
} from "@krak-stack/registry/view-button/react";

export const ListViewOptions = ({
  listLabel,
  galleryLabel,
}: {
  listLabel: string;
  galleryLabel: string;
}) => {
  const [value, setValue] = useState<ViewSettings>({
    view: "list",
    grouping: [],
    visibility: {},
  });
  return (
    <ViewButton
      value={value}
      layouts={[
        { id: "list", label: listLabel },
        { id: "gallery", label: galleryLabel },
      ]}
      onChange={(action) => {
        if (action._tag === "Layout")
          setValue((current) => ({ ...current, view: action.view }));
      }}
    />
  );
};
