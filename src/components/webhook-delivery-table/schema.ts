import { Schema } from "effect";
import { DataTableQuerySchema } from "@/components/data-table/schema";

export const WebhookDeliveryRowSchema = Schema.Struct({
  id: Schema.String,
  event: Schema.String,
  status: Schema.Literals(["pending", "success", "failed"]),
  retries: Schema.Number,
  error: Schema.NullOr(Schema.String),
  retryAt: Schema.Date,
  createdAt: Schema.Date,
  completedAt: Schema.NullOr(Schema.Date),
  data: Schema.Json,
}).annotate({ identifier: "WebhookDeliveryRow" });
export type WebhookDeliveryRow = typeof WebhookDeliveryRowSchema.Type;

const Label = Schema.Literals([
  "identifier",
  "event",
  "status",
  "pending",
  "success",
  "failed",
  "retries",
  "retryAt",
  "errorUnavailable",
  "payload",
  "viewPayload",
  "createdAt",
  "completedAt",
  "search",
  "allEvents",
  "allStatuses",
  "loading",
  "empty",
  "error",
  "close",
  "export",
  "links",
]);
export const WebhookDeliverySharedPropsSchema = Schema.Struct({
  entries: Schema.Array(WebhookDeliveryRowSchema),
  rowCount: Schema.Number,
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(
      Schema.String,
      Schema.Record(Label, Schema.optionalKey(Schema.String)),
    ),
  ),
  events: Schema.optional(
    Schema.Array(Schema.Struct({ value: Schema.String, label: Schema.String })),
  ),
}).annotate({ identifier: "WebhookDeliverySharedProps" });
export type WebhookDeliverySharedProps =
  typeof WebhookDeliverySharedPropsSchema.Type;

export const WebhookDeliveryQuerySchema = Schema.Struct({
  ...DataTableQuerySchema.fields,
  search: Schema.optional(Schema.String),
  event: Schema.optional(Schema.String),
  status: Schema.optional(WebhookDeliveryRowSchema.fields.status),
}).annotate({ identifier: "WebhookDeliveryQuery" });
export type WebhookDeliveryQuery = typeof WebhookDeliveryQuerySchema.Type;

export const WebhookDeliveryTableHtmlPropsSchema = Schema.Struct({
  ...WebhookDeliverySharedPropsSchema.fields,
  query: WebhookDeliveryQuerySchema,
  status: Schema.optional(Schema.Literals(["loading", "error", "ready"])),
  canExport: Schema.optional(Schema.Boolean),
  links: Schema.optional(
    Schema.Record(
      Schema.String,
      Schema.Array(
        Schema.Struct({
          label: Schema.String,
          href: Schema.String,
        }),
      ),
    ),
  ),
}).annotate({ identifier: "WebhookDeliveryTableHtmlProps" });
export type WebhookDeliveryTableHtmlProps =
  typeof WebhookDeliveryTableHtmlPropsSchema.Type;
