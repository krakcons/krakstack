import { useState } from "react";
import { IconInput } from "@krak-stack/registry/icon-input/react";

export const WorkspaceIcon = () => {
  const [icon, setIcon] = useState("circle-help");
  return <IconInput collection="lucide" value={icon} onValueChange={setIcon} />;
};
