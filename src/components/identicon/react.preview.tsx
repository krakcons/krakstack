import { identiconPreviewRows } from "./index.preview";
import { Identicon } from "./react";

export const Preview = () => (
  <div className="grid gap-3">
    {identiconPreviewRows.map(({ variant, examples }) => (
      <div className="flex flex-wrap items-center gap-2" key={variant}>
        <code className="text-muted-foreground w-24 text-xs">{variant}</code>
        {examples.map((props) => (
          <Identicon key={props.seed} {...props} />
        ))}
      </div>
    ))}
  </div>
);
