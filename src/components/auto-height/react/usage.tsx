import { AutoHeight } from "@krak-stack/registry/auto-height/react";

export const Summary = ({ expanded }: { expanded: boolean }) => (
  <AutoHeight className="rounded-lg border" contentClassName="p-4">
    <p>Summary</p>
    {expanded ? <p>Additional content</p> : null}
  </AutoHeight>
);
