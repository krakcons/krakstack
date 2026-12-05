import { AuditLogTable } from "./react";
import { getLocale } from "@/paraglide/runtime";
import { useState } from "react";
import type { EventQuery } from "@/services/events/schema";
import { auditLogPreview, auditPreviewPage } from "./index.preview";

export const Preview = () => {
  const [state, setState] = useState<EventQuery>({ page: 0, pageSize: 20 });
  return (
    <div className="flex h-72 flex-col">
      <AuditLogTable
        {...auditLogPreview}
        {...auditPreviewPage(state, getLocale())}
        state={state}
        onStateChange={setState}
        locale={getLocale()}
      />
    </div>
  );
};
