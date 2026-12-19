import { Predicate } from "effect";
import type { TabularExport } from "./schema";

const pageWidth = 842;
const pageHeight = 595;
const scale = 2;
const margin = 32;
const lineHeight = 16;
const padding = 8;
const maxColumns = 6;

const wrapText = (
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
) => {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r\n?|\n/u)) {
    let line = "";
    for (const word of paragraph.match(/\S+\s*|\s+/gu) ?? []) {
      if (line && context.measureText(line + word.trimEnd()).width > width) {
        lines.push(line.trimEnd());
        line = "";
      }
      if (context.measureText(word.trimEnd()).width <= width) {
        line += word;
        continue;
      }
      for (const character of word.trimEnd()) {
        if (line && context.measureText(line + character).width > width) {
          lines.push(line);
          line = "";
        }
        line += character;
      }
      line += word.slice(word.trimEnd().length);
    }
    lines.push(line.trimEnd());
  }
  return lines;
};

const renderPages = function* ({ headers, rows }: TabularExport) {
  const canvas = document.createElement("canvas");
  canvas.width = pageWidth * scale;
  canvas.height = pageHeight * scale;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable for PDF export.");
  context.scale(scale, scale);
  context.textBaseline = "top";

  let y = margin;
  const clear = () => {
    context.fillStyle = "white";
    context.fillRect(0, 0, pageWidth, pageHeight);
    y = margin;
  };
  const image = () => {
    const jpeg = canvas.toDataURL("image/jpeg", 0.92);
    if (!jpeg.startsWith("data:image/jpeg;base64,"))
      throw new Error("Canvas could not encode the PDF page.");
    return Uint8Array.from(atob(jpeg.slice(jpeg.indexOf(",") + 1)), (byte) =>
      byte.charCodeAt(0),
    );
  };

  clear();
  if (headers.length === 0) {
    yield image();
    return;
  }

  const tableWidth = pageWidth - margin * 2;
  for (let start = 0; start < headers.length; start += maxColumns) {
    const labels = headers.slice(start, start + maxColumns);
    const columnWidth = tableWidth / labels.length;
    const font = (header: boolean) => `${header ? "bold " : ""}11px sans-serif`;
    const wrap = (row: TabularExport["rows"][number], header: boolean) => {
      context.font = font(header);
      return row.map((value) =>
        wrapText(context, String(value ?? ""), columnWidth - 2 * padding),
      );
    };
    const draw = (
      cells: string[][],
      header: boolean,
      offset: number,
      count: number,
    ) => {
      const height = count * lineHeight + 2 * padding;
      context.fillStyle = header ? "#e8edf3" : "white";
      context.fillRect(margin, y, tableWidth, height);
      context.strokeStyle = "#d4dae2";
      context.fillStyle = "#17212e";
      context.font = font(header);
      cells.forEach((lines, column) => {
        const x = margin + column * columnWidth;
        context.strokeRect(x, y, columnWidth, height);
        lines
          .slice(offset, offset + count)
          .forEach((line, index) =>
            context.fillText(
              line,
              x + padding,
              y + padding + index * lineHeight,
            ),
          );
      });
      y += height;
    };
    const heading = wrap(labels, true);
    const headingLines = Math.max(...heading.map((cell) => cell.length));
    const fits = () =>
      Math.floor((pageHeight - margin - y - 2 * padding) / lineHeight);
    const repeatHeading = headingLines <= Math.floor(fits() / 2);

    for (const [index, row] of [labels, ...rows].entries()) {
      const header = index === 0;
      const cells = header
        ? heading
        : wrap(row.slice(start, start + labels.length), false);
      const lineCount = Math.max(1, ...cells.map((cell) => cell.length));
      for (let offset = 0; offset < lineCount;) {
        if (fits() < 1) {
          yield image();
          clear();
          if (!header && repeatHeading) draw(heading, true, 0, headingLines);
        }
        const count = Math.min(fits(), lineCount - offset);
        draw(cells, header, offset, count);
        offset += count;
      }
    }
    yield image();
    clear();
  }
};

export const encodePdf = (table: TabularExport, type: string) => {
  const parts: BlobPart[] = [];
  const offsets = [0];
  const pageIds: string[] = [];
  const encoder = new TextEncoder();
  let length = 0;
  const append = (part: string | Uint8Array<ArrayBuffer>) => {
    const bytes = Predicate.isString(part) ? encoder.encode(part) : part;
    parts.push(bytes);
    length += bytes.byteLength;
  };
  const object = (
    id: number,
    body: string,
    stream?: Uint8Array<ArrayBuffer>,
  ) => {
    offsets[id] = length;
    append(`${id} 0 obj\n${body}\n`);
    if (stream) {
      append("stream\n");
      append(stream);
      append("\nendstream\n");
    }
    append("endobj\n");
  };

  append("%PDF-1.4\n%âãÏÓ\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  const paint = encoder.encode(
    `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /PageImage Do Q`,
  );
  for (const jpeg of renderPages(table)) {
    const page = 3 + pageIds.length * 3;
    pageIds.push(`${page} 0 R`);
    object(
      page,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /PageImage ${page + 1} 0 R >> >> /Contents ${page + 2} 0 R >>`,
    );
    object(
      page + 1,
      `<< /Type /XObject /Subtype /Image /Width ${pageWidth * scale} /Height ${pageHeight * scale} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,
      jpeg,
    );
    object(page + 2, `<< /Length ${paint.length} >>`, paint);
  }
  object(
    2,
    `<< /Type /Pages /Kids [${pageIds.join(" ")}] /Count ${pageIds.length} >>`,
  );
  const xref = length;
  append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (const offset of offsets.slice(1))
    append(`${String(offset).padStart(10, "0")} 00000 n \n`);
  append(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  return new Blob(parts, { type });
};
