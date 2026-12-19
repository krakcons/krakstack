import { Effect, Predicate, Redacted, Schema, Stream } from "effect";
import { Csv } from "effect/encoding";
import { Command, Component, UiSchema } from "effect/ui";
import { encodePdf } from "./pdf";
import { encodeXlsx } from "./xlsx";
import {
  ExportCell,
  ExportFormat,
  ExportMenuPropsSchema,
  type DocumentExportFormat,
  type ExportButtonProps,
  type ExportMenuProps,
  type TabularExport,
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
  Array.from(new Set(formats ?? ExportFormat.literals)).map((format) => ({
    id: format,
    label: format.toUpperCase(),
    format,
  }));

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

export const exportFilename = (name: string, extension: string) => {
  const basenameStart =
    Math.max(name.lastIndexOf("/"), name.lastIndexOf("\\")) + 1;
  const dot = name.lastIndexOf(".");
  const stem = dot > basenameStart ? name.slice(0, dot) : name;
  return `${stem}.${extension}`;
};

export const downloadBlob = (
  content: string | Blob,
  type: string,
  filename: string,
) => {
  const url = window.URL.createObjectURL(
    Predicate.isString(content) ? new Blob([content], { type }) : content,
  );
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
const isExportCell = Schema.is(ExportCell);
const encodeJson = Schema.encodeSync(Schema.fromJsonString(Schema.Json));
const encodePrettyJson = Schema.encodeSync(
  Schema.fromJsonString(Schema.Json, { space: 2 }),
);

// CSV quoting does not prevent spreadsheet apps from evaluating a text cell.
const spreadsheetText = (value: string): string =>
  /^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(value) ? `'${value}` : value;

const jsonTable = (data: typeof Schema.Json.Type): TabularExport => {
  const rows = (isJsonArray(data) ? data : [data]).map((row) =>
    isJsonRecord(row) ? row : { value: row },
  );
  const fields = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  return {
    headers: fields,
    rows: rows.map((row) =>
      fields.map((field) => {
        const value = Object.hasOwn(row, field) ? (row[field] ?? null) : null;
        return isExportCell(value) ? value : encodeJson(value);
      }),
    ),
  };
};

const encodeJsonAsCsv = (table: TabularExport) =>
  encodeCsv(
    table.headers.map(spreadsheetText),
    table.rows.map((row) =>
      row.map((value) =>
        Predicate.isString(value) ? spreadsheetText(value) : value,
      ),
    ),
  );

export const exportMimeTypes = {
  csv: "text/csv;charset=utf-8",
  json: "application/json;charset=utf-8",
  pdf: "application/pdf",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
} as const;

export const encodeExportDocument = (
  table: TabularExport,
  format: DocumentExportFormat,
) =>
  format === "pdf"
    ? encodePdf(table, exportMimeTypes.pdf)
    : encodeXlsx(table, exportMimeTypes.xlsx);

export const exportFile = (
  data: typeof Schema.Json.Type,
  format: ExportFormat,
  fileName = "export",
) => ({
  filename: exportFilename(fileName, format),
  content:
    format === "json"
      ? encodePrettyJson(data)
      : format === "csv"
        ? encodeJsonAsCsv(jsonTable(data))
        : encodeExportDocument(jsonTable(data), format),
  type: exportMimeTypes[format],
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
      fileName: Schema.String,
      data: Schema.Redacted(Schema.Json, { disallowJsonEncode: true }),
      format: ExportFormat,
    },
  },
  ({ fileName, data, format }) =>
    Effect.try(() => {
      const { content, type, filename } = exportFile(
        Redacted.value(data),
        format,
        fileName,
      );
      downloadBlob(content, type, filename);
    }).pipe(
      Effect.match({
        onSuccess: () => DownloadMessage.Finished({ failed: false }),
        onFailure: () => DownloadMessage.Finished({ failed: true }),
      }),
    ),
);
