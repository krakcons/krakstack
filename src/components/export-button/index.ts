import { Effect, Redacted, Schema, Stream } from "effect";
import { Csv } from "effect/encoding";
import { Command, Component, UiSchema } from "effect/ui";
import {
  ExportFormat,
  ExportMenuPropsSchema,
  type ExportButtonProps,
  type ExportMenuProps,
} from "./schema";

export const exportLabels = ({
  label,
  loadingLabel,
  locale,
}: Pick<ExportButtonProps, "label" | "loadingLabel" | "locale">) => {
  const french = locale?.toLowerCase().startsWith("fr");
  return {
    label: label ?? (french ? "Exporter" : "Export"),
    loading: loadingLabel ?? (french ? "Chargement…" : "Loading…"),
    failed: french ? "L’exportation a échoué." : "Export failed.",
  };
};

export const exportDisabled = ({ actions, pending }: ExportMenuProps) =>
  !!pending || actions.every((action) => action.disabled);

export const ExportMessage = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Picked: { id: Schema.String },
}).annotate({ identifier: "ExportButtonMessage" });

export const ExportEvents = UiSchema.TaggedEnum({
  Requested: { id: Schema.String },
}).annotate({ identifier: "ExportButtonEvents" });

export const exportButtonOptions = {
  name: "ExportMenu",
  props: ExportMenuPropsSchema,
  model: Schema.Boolean,
  message: ExportMessage,
  events: ExportEvents,
  restore: false,
} as const;

type Message = typeof ExportMessage.Type;
type Events = typeof ExportEvents.Type;
const update: (
  $: Component.Update<boolean, Message, Events, ExportMenuProps>,
  message: Message,
) => boolean | Component.Step<boolean, Message, Events> = Component.define(
  exportButtonOptions,
).update({
  Opened: ($) => !exportDisabled($.props),
  Closed: () => false,
  Picked: ($, { id }) =>
    !$.props.pending &&
    $.props.actions.some((action) => action.id === id && !action.disabled)
      ? $.set(false).emit(ExportEvents.Requested({ id }))
      : false,
});

export const exportButtonBehaviours = { init: () => false, update };

export const exportFormatActions = ({
  formats,
}: Pick<ExportButtonProps, "formats">) =>
  Array.from(new Set<ExportFormat>(formats ?? ["csv", "json"])).map(
    (format) => ({
      id: format,
      label: format.toUpperCase(),
      format,
    }),
  );

export type CsvValue = string | number | boolean | null | undefined;
export const encodeCsv = (
  headers: readonly CsvValue[],
  data: readonly (readonly CsvValue[])[],
) =>
  Effect.runSync(
    Stream.fromIterable([headers, ...data]).pipe(
      Stream.map((row) =>
        row.map((value) => (value == null ? "" : String(value))),
      ),
      Stream.pipeThroughChannel(Csv.encodeString({ newline: "\n" })),
      Stream.runCollect,
      Effect.map((parts) => parts.join("").slice(0, -1)),
    ),
  );

export const exportFilename = (name: string, extension: string) =>
  name.includes(".")
    ? name.replace(/\.[^/.]+$/, `.${extension}`)
    : `${name}.${extension}`;

export const downloadBlob = (
  content: string,
  type: string,
  filename: string,
) => {
  const url = window.URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    requestAnimationFrame(() => window.URL.revokeObjectURL(url));
  }
};

const JsonRecord = Schema.Record(Schema.String, Schema.Json);
const isJsonRecord = Schema.is(JsonRecord);
const isJsonArray = Schema.is(Schema.Array(Schema.Json));
const encodeJson = Schema.encodeSync(Schema.fromJsonString(Schema.Json));
const encodePrettyJson = Schema.encodeSync(
  Schema.fromJsonString(Schema.Json, { space: 2 }),
);

// CSV quoting does not prevent spreadsheet apps from evaluating a text cell.
const spreadsheetText = (value: string): string =>
  /^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(value) ? `'${value}` : value;

const encodeJsonAsCsv = (data: typeof Schema.Json.Type) => {
  const rows = (isJsonArray(data) ? data : [data]).map((row) =>
    isJsonRecord(row) ? row : { value: row },
  );
  const fields = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  return encodeCsv(
    fields.map(spreadsheetText),
    rows.map((row) =>
      fields.map((field) => {
        const value = Object.hasOwn(row, field) ? row[field] : undefined;
        if (typeof value === "string") return spreadsheetText(value);
        return value !== null && typeof value === "object"
          ? encodeJson(value)
          : value;
      }),
    ),
  );
};

export const exportFile = (
  data: typeof Schema.Json.Type,
  format: ExportFormat,
  fileName = "export",
) => ({
  filename: exportFilename(fileName, format),
  content: format === "csv" ? encodeJsonAsCsv(data) : encodePrettyJson(data),
  type:
    format === "csv"
      ? "text/csv;charset=utf-8"
      : "application/json;charset=utf-8",
});

export const isExportFormat = Schema.is(ExportFormat);

export const DownloadMessage = UiSchema.TaggedEnum({
  Download: { format: ExportFormat },
  Finished: { failed: Schema.Boolean },
}).annotate({ identifier: "ExportDownloadMessage" });

export const DownloadExport = Command.make(
  "ExportButton/Download",
  {
    args: {
      filename: Schema.String,
      content: Schema.Redacted(Schema.String, { disallowJsonEncode: true }),
      type: Schema.String,
    },
  },
  ({ filename, content, type }) =>
    Effect.try(() =>
      downloadBlob(Redacted.value(content), type, filename),
    ).pipe(
      Effect.match({
        onSuccess: () => DownloadMessage.Finished({ failed: false }),
        onFailure: () => DownloadMessage.Finished({ failed: true }),
      }),
    ),
);
