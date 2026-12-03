import { useState } from "react";
import type { NotificationDeliveriesProps } from "@krak-stack/notifications/admin/deliveries/react";
import { NotificationDeliveries } from "@krak-stack/notifications/admin/deliveries/react";

export const Preview = () => {
  const [view, setView] =
    useState<NotificationDeliveriesProps["view"]>("overview");
  const [source, setSource] =
    useState<NotificationDeliveriesProps["source"]>("all");
  const [table, setTable] = useState<NotificationDeliveriesProps["table"]>({
    page: 0,
    pageSize: 20,
  });
  return (
    <NotificationDeliveries
      source={source}
      onSource={setSource}
      view={view}
      onView={setView}
      overview={{
        total: 24,
        queued: 3,
        processing: 1,
        retrying: 0,
        accepted: 20,
        failed: 0,
        suppressed: 0,
        cancelled: 0,
        feedbackCovered: 20,
        feedbackUnavailable: 0,
        confirmed: 18,
        hardBounced: 0,
        softBounced: 0,
        complained: 0,
      }}
      activity={{ items: [], total: 0 }}
      table={table}
      total={0}
      onTable={setTable}
      pending={false}
      inspecting={false}
      onInspect={() => {}}
      onRefresh={() => {}}
    />
  );
};
