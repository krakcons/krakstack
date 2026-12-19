import { expect, it } from "@effect/vitest";
import { Effect, Stream, type Schema } from "effect";
import { Zip } from "effect/encoding";
import { exportFile, exportFilename, exportFormatActions } from "./index";

const rows: typeof Schema.Json.Type = [
  { name: "A, B", info: { score: 2 } },
  { name: "C", active: false, info: null },
];

it("uses the union of keys for CSV and quotes nested JSON values", () => {
  expect(exportFile(rows, "csv", "report.json")).toEqual({
    filename: "report.csv",
    content: 'name,info,active\n"A, B","{""score"":2}",\nC,,false',
    type: "text/csv;charset=utf-8",
  });
});

it("retains the original structure in JSON exports", () => {
  expect(exportFile({ rows }, "json")).toEqual({
    filename: "export.json",
    content: JSON.stringify({ rows }, null, 2),
    type: "application/json;charset=utf-8",
  });
});

it("exports formula-like headers and strings as text without changing numbers", () => {
  const data = [{ "+Label": " =Review", note: "@review", count: -2 }];
  expect(exportFile(data, "csv").content).toBe(
    "'+Label,note,count\n' =Review,'@review,-2",
  );
  expect(exportFile(data, "json").content).toBe(JSON.stringify(data, null, 2));
});

it("offers PDF and XLSX by default and accepts explicit format choices", () => {
  expect(exportFormatActions({}).map(({ id }) => id)).toEqual([
    "csv",
    "json",
    "pdf",
    "xlsx",
  ]);
  expect(
    exportFormatActions({ formats: ["xlsx", "xlsx"] }).map(({ id }) => id),
  ).toEqual(["xlsx"]);
});

it.each([
  ["report", "report.xlsx"],
  ["report.", "report.xlsx"],
  ["report.json", "report.xlsx"],
  [".report", ".report.xlsx"],
  ["reports.v2/report", "reports.v2/report.xlsx"],
])("gives %s the selected extension", (name, expected) => {
  expect(exportFilename(name, "xlsx")).toBe(expected);
});

it.effect(
  "exports typed XLSX cells and writes formula-like strings as text",
  () =>
    Effect.gen(function* () {
      const file = exportFile(
        [
          {
            "Nom & prénom": "Élodie < 3",
            formula: "=1+1",
            score: -2,
            active: false,
            escaped: "_x000D_\r\n😀",
          },
          { score: 0 },
        ],
        "xlsx",
        "report.json",
      );
      expect(file.filename).toBe("report.xlsx");
      expect(file.type).toBe(
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
      if (!(file.content instanceof Blob))
        throw new Error("Expected an XLSX blob");
      const blob = file.content;
      const bytes = yield* Effect.promise(() => blob.arrayBuffer());
      const entries = yield* Stream.make(new Uint8Array(bytes)).pipe(
        Stream.pipeThroughChannel(Zip.decode()),
        Stream.mapEffect(({ header, body }) =>
          body.pipe(
            Stream.decodeText(),
            Stream.runFold(
              () => "",
              (xml, part) => xml + part,
            ),
            Effect.map((xml) => [header.path, xml] as const),
          ),
        ),
        Stream.runCollect,
      );
      const files = new Map(entries);
      expect(files.get("xl/workbook.xml")).toContain('sheetId="1"');
      const sheet = files.get("xl/worksheets/sheet1.xml");
      expect(sheet).toContain("Nom &amp; prénom");
      expect(sheet).toContain("Élodie &lt; 3");
      expect(sheet).toContain(
        '<c r="B2" t="inlineStr"><is><t xml:space="preserve">=1+1</t>',
      );
      expect(sheet).toContain('<c r="C2"><v>-2</v></c>');
      expect(sheet).toContain('<c r="D2" t="b"><v>0</v></c>');
      expect(sheet).toContain("_x005F_x000D__x000d_\n😀");
      expect(sheet).toContain('<row r="3"><c r="C3"><v>0</v></c></row>');
      expect(sheet).not.toContain("<f>");
    }),
);

it("rejects XLSX cells beyond Excel's text limit instead of truncating them", () => {
  expect(() => exportFile([{ name: "a".repeat(32_768) }], "xlsx")).toThrow(
    RangeError,
  );
});
