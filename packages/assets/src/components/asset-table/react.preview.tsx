import { useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AssetTable } from "./react";
import { assets, previewAction } from "./index.preview";

export const Preview = () => {
  const locale = getLocale();
  const [feedback, setFeedback] = useState("");
  return (
    <div className="grid min-w-0 gap-2">
      <p className="text-muted-foreground text-sm">
        {m.asset_table_preview_actions_hint()}
      </p>
      <AssetTable
        assets={assets}
        locale={locale}
        timeZone="UTC"
        onReplace={({ id }) =>
          setFeedback(previewAction(locale, "replace", id))
        }
        onDelete={({ id }) => setFeedback(previewAction(locale, "delete", id))}
      />
      <p role="status" className="text-muted-foreground text-sm empty:hidden">
        {feedback}
      </p>
    </div>
  );
};
