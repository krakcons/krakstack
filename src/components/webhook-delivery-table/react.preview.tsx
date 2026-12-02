import { getLocale } from "@/paraglide/runtime";
import { WebhookDeliveryTable, type WebhookDeliveryRow } from "./react";

const entries: readonly WebhookDeliveryRow[] = [
  {
    id: "delivery-1",
    event: "invoice.paid",
    status: "success",
    retries: 0,
    error: null,
    retryAt: new Date("2026-11-01T19:00:00Z"),
    createdAt: new Date("2026-11-01T19:00:00Z"),
    completedAt: new Date("2026-11-01T19:00:01Z"),
    data: { invoiceId: "invoice-1" },
  },
  {
    id: "delivery-2",
    event: "invoice.paid",
    status: "pending",
    retries: 1,
    error: "HTTP 503",
    retryAt: new Date("2026-11-01T20:00:00Z"),
    createdAt: new Date("2026-11-01T19:30:00Z"),
    completedAt: null,
    data: { invoiceId: "invoice-2" },
  },
];

export const Preview = () => (
  <WebhookDeliveryTable
    entries={entries}
    rowCount={entries.length}
    locale={getLocale()}
  />
);
