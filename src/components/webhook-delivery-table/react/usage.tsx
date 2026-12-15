import {
  WebhookDeliveryTable,
  type WebhookDeliveryRow,
  type WebhookDeliveryTableProps,
} from "@krak-stack/registry/webhook-delivery-table/react";

// Fetch a new server page when onStateChange receives a query.
export const Deliveries = ({
  entries,
  rowCount,
  state,
  onStateChange,
}: WebhookDeliveryTableProps<WebhookDeliveryRow>) => (
  <WebhookDeliveryTable
    entries={entries}
    rowCount={rowCount}
    state={state}
    onStateChange={onStateChange}
  />
);
