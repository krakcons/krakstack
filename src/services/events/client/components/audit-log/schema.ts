import { Schema } from "effect";
import { AuditLogTablePropsSchema } from "@/components/audit-log-table/schema";
import { AuditLogQuery } from "../../../api.group";
import { AuditLog } from "../../index";

export const AuditLogProps = Schema.Struct({
  scopeKey: AuditLog.args.fields.scopeKey,
  initialState: Schema.optionalKey(Schema.toType(AuditLogQuery)),
  locale: AuditLogTablePropsSchema.fields.locale,
  events: AuditLogTablePropsSchema.fields.events,
  messages: Schema.optionalKey(
    Schema.Record(
      Schema.String,
      Schema.Struct({
        ...AuditLogTablePropsSchema.fields.messages.schema.value.fields,
        error: Schema.optionalKey(Schema.String),
        retry: Schema.optionalKey(Schema.String),
      }),
    ),
  ),
}).annotate({ identifier: "AuditLogViewProps" });
export type AuditLogProps = typeof AuditLogProps.Type;
