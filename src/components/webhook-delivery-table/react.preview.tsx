import { useState } from "react";
import type { DataTablePublicState } from "@/components/ui/data-table";
import { getLocale } from "@/paraglide/runtime";
import { events, matchingDeliveries } from "./index.preview";
import { WebhookDeliveryTable } from "./react";

export const Preview = () => {
  const [state, setState] = useState<DataTablePublicState>({
    page: 0,
    pageSize: 10,
  });
  const rows = matchingDeliveries(state);
  return (
    <WebhookDeliveryTable
      entries={rows.slice(
        state.page * state.pageSize,
        (state.page + 1) * state.pageSize,
      )}
      rowCount={rows.length}
      events={events}
      locale={getLocale()}
      state={state}
      onStateChange={setState}
    />
  );
};
