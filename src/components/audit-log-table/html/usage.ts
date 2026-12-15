import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import {
  AuditLogQuerySchema,
  AuditLogTable,
  type AuditLogQuery,
  type AuditLogTableProps,
} from "@krak-stack/registry/audit-log-table/html";

const Message = UiSchema.TaggedEnum({
  StateChanged: { state: AuditLogQuerySchema },
});

export const Activity = (page: (state: AuditLogQuery) => AuditLogTableProps) =>
  Html.component({
    name: "Activity",
    model: AuditLogQuerySchema,
    message: Message,
  }).make({
    init: () => ({ page: 0, pageSize: 20 }),
    // The host supplies an authorized server page for the requested state.
    update: { StateChanged: (_, { state }) => state },
    view: (h, state) =>
      AuditLogTable(h, {
        props: { ...page(state), state },
        onEmit: { StateChanged: Message.StateChanged },
      }),
  });
