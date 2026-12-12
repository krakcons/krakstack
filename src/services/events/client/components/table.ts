import { Schema } from "effect";

export const messageOverrides = <const Fields extends Schema.Struct.Fields>(
  fields: Fields,
) => Schema.optionalKey(Schema.Record(Schema.String, Schema.Struct(fields)));

export const resolveEventsMessages = <A extends Record<string, string>>(
  defaults: { en: A; fr: A },
  locale: string | undefined,
  messages: Readonly<Record<string, Partial<A>>> | undefined,
): A => {
  const language = locale?.toLowerCase().split("-")[0] ?? "en";
  return {
    ...(language === "fr" ? defaults.fr : defaults.en),
    ...messages?.[language],
    ...(locale && messages?.[locale]),
  };
};
import { DataTablePropsSchema } from "@/components/data-table/schema";

export const commonFields = {
  label: Schema.String,
  locale: Schema.optionalKey(Schema.String),
  state: DataTablePropsSchema.fields.state,
  status: DataTablePropsSchema.fields.status,
  rowCount: Schema.optionalKey(
    Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  ),
};

export const tableFeatures = (
  name: "events" | "sessions" | "session-activity",
  rowCount?: number,
) => ({
  sorting: false,
  search: true,
  filtering: name !== "sessions",
  pagination:
    rowCount === undefined
      ? { mode: "client" as const }
      : { mode: "server" as const, rowCount },
  export: {
    baseName: name,
    scope:
      rowCount === undefined
        ? ("filteredRows" as const)
        : ("currentPage" as const),
  },
  virtualization: { scroll: "internal" as const },
});
