import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import {
  WebhookDeliveryQuerySchema as Query,
  WebhookDeliveryTable,
} from "@krak-stack/registry/webhook-delivery-table/html";
const Message = UiSchema.TaggedEnum({ QueryChanged: { query: Query } });

export const Deliveries = Html.component({
  name: "Deliveries",
  model: Query,
  message: Message,
}).make({
  init: () => ({ page: 0, pageSize: 10 }),
  update: {
    // In production, load the authorized page for this query.
    QueryChanged: (_, { query }) => query,
  },
  view: (h, query) =>
    WebhookDeliveryTable(h, {
      props: { entries: [], rowCount: 0, query },
      onEmit: {
        QueryChanged: ({ query }) => Message.QueryChanged({ query }),
        ExportRequested: () => undefined,
      },
    }),
});
