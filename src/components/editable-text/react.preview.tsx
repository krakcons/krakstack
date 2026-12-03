import { Effect } from "effect";
import { useId, useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { EditableText } from "./react";

import { initialText, maxLength, simulateSave } from "./index.preview";

export const Preview = () => {
  const id = useId();
  const [value, setValue] = useState(initialText);
  const [fail, setFail] = useState(false);
  return (
    <div className="grid max-w-lg gap-4">
      <label htmlFor={id} className="flex items-center gap-2 text-sm">
        <input
          id={id}
          type="checkbox"
          checked={fail}
          onChange={(event) => setFail(event.target.checked)}
        />
        {m.interactions_simulate_failure()}
      </label>
      <EditableText
        value={value}
        label={m.interactions_project_name()}
        locale={getLocale()}
        maxLength={maxLength}
        onSave={async (next) => {
          await Effect.runPromise(simulateSave(next, fail));
          setValue(next);
        }}
      />
      <p className="text-muted-foreground text-sm">
        {m.interactions_edit_help()}
      </p>
    </div>
  );
};
