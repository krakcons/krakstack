import { webhookDeliveryStatus } from "./index";
import type { WebhookDeliveryQuery, WebhookDeliveryRow } from "./schema";

export const events = [{ value: "invoice.paid", label: "invoice.paid" }];

export const matchingDeliveries = (query: WebhookDeliveryQuery) => {
  const search = query.globalFilter ?? query.search;
  const values = (id: string) =>
    query.filters?.flatMap((filter) =>
      filter.id === id && filter.kind === "values" ? filter.values : [],
    );
  const event = values("event");
  const status = values("status");
  const rows = entries.filter(
    (row) =>
      (!query.status || query.status === webhookDeliveryStatus(row)) &&
      (!query.event || query.event === row.event) &&
      (!event?.length || event.includes(row.event)) &&
      (!status?.length || status.includes(webhookDeliveryStatus(row))) &&
      (!search ||
        `${row.id} ${row.event} ${row.error ?? ""}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  const value = (row: WebhookDeliveryRow, id: string) => {
    switch (id) {
      case "id":
        return row.id;
      case "event":
        return row.event;
      case "status":
        return webhookDeliveryStatus(row);
      case "createdAt":
        return row.createdAt.getTime();
      case "completedAt":
        return row.completedAt?.getTime() ?? Infinity;
      default:
        return "";
    }
  };
  return rows.sort((a, b) => {
    for (const { id, direction } of query.sort ?? []) {
      const left = value(a, id);
      const right = value(b, id);
      const order = left < right ? -1 : left > right ? 1 : 0;
      if (order) return direction === "asc" ? order : -order;
    }
    return 0;
  });
};

export const entries: readonly WebhookDeliveryRow[] = [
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
