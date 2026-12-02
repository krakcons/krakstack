import {
  WebhookDeliveryTable,
  type WebhookDeliveryRow,
  type WebhookDeliveryTableProps,
} from "@krak-stack/registry/webhook-delivery-table/react";

export const DeliveryActivity = ({
  entries,
  rowCount,
  state,
  onStateChange,
}: Pick<
  WebhookDeliveryTableProps<WebhookDeliveryRow>,
  "entries" | "rowCount" | "state" | "onStateChange"
>) => (
  <WebhookDeliveryTable
    entries={entries}
    rowCount={rowCount}
    state={state}
    onStateChange={onStateChange}
  />
);
