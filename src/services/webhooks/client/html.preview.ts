import { Effect } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { WebhookDeliveryTable } from "./html";
import { entries } from "./index.preview";
import { webhookDeliveryStatus } from "./index";
import {
  WebhookDeliveryQuerySchema,
  type WebhookDeliveryQuery,
} from "./schema";

const matching = (query: WebhookDeliveryQuery) =>
  entries.filter(
    (row) =>
      (!query.status || query.status === webhookDeliveryStatus(row)) &&
      (!query.event || query.event === row.event) &&
      (!query.search ||
        `${row.id} ${row.event} ${row.error ?? ""}`
          .toLowerCase()
          .includes(query.search.toLowerCase())),
  );
const Message = UiSchema.TaggedEnum({
  QueryChanged: { query: WebhookDeliveryQuerySchema },
  ExportRequested: { query: WebhookDeliveryQuerySchema },
});
// The fixture is trusted and static. Production hosts should escape CSV values and enforce scope.
const Download = Command.make(
  "DeliveryPreview/Download",
  { args: { query: WebhookDeliveryQuerySchema } },
  ({ query }) =>
    Effect.sync(() => {
      const csv = [
        "id,event,status",
        ...matching(query).map(
          (row) => `${row.id},${row.event},${webhookDeliveryStatus(row)}`,
        ),
      ].join("\r\n");
      const link = document.createElement("a");
      link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
      link.download = "webhook-deliveries.csv";
      link.click();
      return Component.noop;
    }),
);
export const Preview = Html.component({
  name: "WebhookDeliveryTablePreview",
  model: WebhookDeliveryQuerySchema,
  message: Message,
}).make({
  init: () => ({ page: 0, pageSize: 10 }),
  update: {
    QueryChanged: (_, { query }) => query,
    ExportRequested: ($, { query }) => $.run(Download.make({ query })),
  },
  view: (h, query) => {
    const rows = matching(query);
    return WebhookDeliveryTable(h, {
      props: {
        entries: rows.slice(
          query.page * query.pageSize,
          (query.page + 1) * query.pageSize,
        ),
        rowCount: rows.length,
        query,
        locale: getLocale(),
        canExport: true,
      },
      onEmit: {
        QueryChanged: ({ query }) => Message.QueryChanged({ query }),
        ExportRequested: ({ query }) => Message.ExportRequested({ query }),
      },
    });
  },
});
