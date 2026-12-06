import { Schema } from "effect";

const text = Schema.optionalKey(Schema.String);
const PermissionsInputOption = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
}).annotate({ identifier: "PermissionsInputOption" });

const PermissionsInputGroup = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  options: Schema.Array(PermissionsInputOption),
}).annotate({ identifier: "PermissionsInputGroup" });
export type PermissionsInputGroup = typeof PermissionsInputGroup.Type;

export const PermissionsInputProps = Schema.Struct({
  title: Schema.String,
  description: text,
  selectAllLabel: Schema.String,
  clearAllLabel: Schema.String,
  groups: Schema.Array(PermissionsInputGroup),
  selected: Schema.Record(Schema.String, Schema.Boolean),
  disabled: Schema.optionalKey(Schema.Boolean),
  classes: Schema.optionalKey(
    Schema.Struct({
      groups: text,
      trigger: text,
      options: text,
    }),
  ),
}).annotate({ identifier: "PermissionsInputProps" });
export type PermissionsInputProps = typeof PermissionsInputProps.Type;
