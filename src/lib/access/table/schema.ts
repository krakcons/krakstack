import { Schema } from "effect";

const permissions = Schema.Array(Schema.String);
const labels = Schema.Record(Schema.String, Schema.String);
const AccessTableMessagesSchema = Schema.Struct({
  action: Schema.optional(Schema.String),
  allowed: Schema.optional(Schema.String),
  apiKeyPermissions: Schema.optional(Schema.String),
  denied: Schema.optional(Schema.String),
  organizationKey: Schema.optional(Schema.String),
  resource: Schema.optional(Schema.String),
  rolePermissions: Schema.optional(Schema.String),
  userKey: Schema.optional(Schema.String),
}).annotate({ identifier: "AccessTableMessages" });

export const AccessTablePropsSchema = Schema.Struct({
  access: Schema.Struct({
    project: Schema.optionalKey(Schema.String),
    actions: permissions,
    roles: Schema.Record(Schema.String, Schema.UndefinedOr(permissions)),
    apiKeys: Schema.optionalKey(
      Schema.Struct({
        user: permissions,
        organization: permissions,
      }),
    ),
  }),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(AccessTableMessagesSchema),
  labels: Schema.optional(
    Schema.Struct({
      roles: Schema.optionalKey(
        Schema.Record(Schema.String, Schema.UndefinedOr(Schema.String)),
      ),
      permissions: Schema.optionalKey(
        Schema.Record(
          Schema.String,
          Schema.Struct({
            label: Schema.String,
            actions: labels,
          }),
        ),
      ),
    }),
  ),
}).annotate({ identifier: "AccessTableProps" });

export type AccessTableProps = typeof AccessTablePropsSchema.Type;
export type AccessTableMessages = Required<
  typeof AccessTableMessagesSchema.Type
>;
