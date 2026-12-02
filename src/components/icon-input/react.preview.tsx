import { useState } from "react";

import { IconInput } from "./react";

export const Preview = () => {
  const [icon, setIcon] = useState("circle-help");

  return (
    <div className="flex items-center gap-3">
      <IconInput value={icon} onValueChange={setIcon} />
      <output className="text-muted-foreground bg-background rounded px-2 py-1 font-mono text-sm">
        {icon}
      </output>
    </div>
  );
};
