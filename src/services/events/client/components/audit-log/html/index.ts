import { Html } from "effect/ui/html";
import { AuditLogTable } from "@/components/audit-log-table/html";
import { Button } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  AuditLogMessage,
  auditLogBehaviours,
  auditLogOptions,
  auditLogTableProps,
  auditLogFeedback,
} from "../index";

export const AuditLog = Html.component({
  ...auditLogOptions,
  reads: { locale: krakstackLocaleRead },
}).make({
  ...auditLogBehaviours,
  view: (h, state) => {
    const copy = auditLogFeedback(
      h.props.locale ?? h.reads.locale?.locale,
      h.props.messages,
    );
    const props = auditLogTableProps(
      h.props,
      state,
      h.queries.page,
      copy.error,
    );
    return h.div.class("flex min-h-0 flex-col gap-2").children(
      AuditLogTable(h, {
        props,
        onEmit: AuditLogMessage.StateChanged,
      }),
      props.error !== undefined &&
        Button(h, {
          variant: "outline",
          class: "self-start",
          onPress: AuditLogMessage.Retry(),
        }).children(copy.retry),
    );
  },
});
