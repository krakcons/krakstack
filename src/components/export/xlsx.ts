import { Effect, Predicate, Stream } from "effect";
import { Zip } from "effect/encoding";
import type { TabularExport } from "./schema";

const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>';
const spreadsheet = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const officeRelationships =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const packageRelationships =
  "http://schemas.openxmlformats.org/package/2006/relationships";

const xmlText = (text: string) =>
  text
    // Protect literal Excel escapes, then encode characters XML cannot carry.
    .replace(/_x[0-9a-f]{4}_/gi, (match) => `_x005F_${match.slice(1)}`)
    .replace(
      // oxlint-disable-next-line eslint/no-control-regex
      /[\u0000-\u0008\u000B\u000C\u000D\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu,
      (character) =>
        `_x${character.charCodeAt(0).toString(16).padStart(4, "0")}_`,
    )
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const columnName = (index: number) => {
  let name = "";
  for (
    let column = index + 1;
    column > 0;
    column = Math.floor((column - 1) / 26)
  )
    name = String.fromCharCode(65 + ((column - 1) % 26)) + name;
  return name;
};

export const encodeXlsx = ({ headers, rows }: TabularExport, type: string) => {
  if (headers.length > 16_384 || rows.length + 1 > 1_048_576)
    throw new RangeError("The export exceeds Excel's worksheet size limit.");

  const columns = headers.map((_, index) => columnName(index));
  const sheetData = [headers, ...rows].map((row, index) => {
    const rowNumber = index + 1;
    const cells = row.map((value, column) => {
      if (value == null) return "";
      const ref = `r="${columns[column]}${rowNumber}"`;
      if (Predicate.isBoolean(value))
        return `<c ${ref} t="b"><v>${value ? 1 : 0}</v></c>`;
      if (Predicate.isNumber(value) && Number.isFinite(value))
        return `<c ${ref}><v>${value}</v></c>`;
      const text = String(value);
      if (text.length > 32_767)
        throw new RangeError(
          "An export cell exceeds Excel's text length limit.",
        );
      return `<c ${ref} t="inlineStr"><is><t xml:space="preserve">${xmlText(text)}</t></is></c>`;
    });
    return `<row r="${rowNumber}">${cells.join("")}</row>`;
  });

  const files = {
    "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
      <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
    </Types>`,
    "_rels/.rels": `<Relationships xmlns="${packageRelationships}">
      <Relationship Id="rId1" Type="${officeRelationships}/officeDocument" Target="xl/workbook.xml"/>
    </Relationships>`,
    "xl/workbook.xml": `<workbook xmlns="${spreadsheet}" xmlns:r="${officeRelationships}">
      <sheets><sheet name="Export" sheetId="1" r:id="rId1"/></sheets>
    </workbook>`,
    "xl/_rels/workbook.xml.rels": `<Relationships xmlns="${packageRelationships}">
      <Relationship Id="rId1" Type="${officeRelationships}/worksheet" Target="worksheets/sheet1.xml"/>
    </Relationships>`,
    "xl/worksheets/sheet1.xml": `<worksheet xmlns="${spreadsheet}"><sheetData>${sheetData.join("")}</sheetData></worksheet>`,
  };
  const parts = Effect.runSync(
    Stream.fromIterable(Object.entries(files)).pipe(
      Stream.map(([path, xml]) =>
        Zip.file(path, xmlHeader + xml, { method: "Store" }),
      ),
      Stream.pipeThroughChannel(Zip.encode()),
      Stream.runCollect,
    ),
  );
  return new Blob(
    parts.map((part) => Uint8Array.from(part)),
    { type },
  );
};
