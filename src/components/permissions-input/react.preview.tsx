import { useState } from "react";
import { applyChange, example, initialSelection } from "./index.preview";
import { PermissionsInput } from "./react";

export const Preview = () => {
  const [selected, setSelected] = useState(initialSelection);
  return (
    <PermissionsInput
      {...example(selected)}
      onChange={(change) =>
        setSelected((current) => applyChange(current, change))
      }
    />
  );
};
