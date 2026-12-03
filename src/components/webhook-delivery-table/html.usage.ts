import type { Html } from "effect/ui/html";
import {
  WebhookDeliveryTable,
  type WebhookDeliveryQuery,
  type WebhookDeliveryTableProps,
} from "@krak-stack/registry/webhook-delivery-table/html";

type HostMessage = {
  readonly _tag: "LoadDeliveries" | "ExportDeliveries";
  readonly query: WebhookDeliveryQuery;
};

// Return the latest query immediately, then replace entries and rowCount
// together when the active request completes. Discard stale results.
export const deliveryView = (
  h: Html.H<HostMessage>,
  props: WebhookDeliveryTableProps,
) =>
  WebhookDeliveryTable(h, {
    props,
    onEmit: {
      QueryChanged: ({
        query,
      }: {
        query: WebhookDeliveryQuery;
      }): HostMessage => ({ _tag: "LoadDeliveries", query }),
      ExportRequested: ({
        query,
      }: {
        query: WebhookDeliveryQuery;
      }): HostMessage => ({ _tag: "ExportDeliveries", query }),
    },
  });
