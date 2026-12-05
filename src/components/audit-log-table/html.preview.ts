import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { AuditLogQuerySchema, AuditLogTable } from "./html";
import { auditLogPreview, auditPreviewPage } from "./index.preview";

const Message = UiSchema.TaggedEnum({
  StateChanged: { state: AuditLogQuerySchema },
});

export const Preview = Html.component({
  name: "AuditLogTablePreview",
  model: AuditLogQuerySchema,
  message: Message,
}).make({
  init: () => ({ page: 0, pageSize: 20 }),
  update: { StateChanged: (_, { state }) => state },
  view: (h, state) => {
    const locale = getLocale();
    return h.div.class("flex h-72 flex-col").children(
      AuditLogTable(h, {
        props: {
          ...auditLogPreview,
          ...auditPreviewPage(state, locale),
          state,
          locale,
        },
        onEmit: { StateChanged: Message.StateChanged },
      }),
    );
  },
});
