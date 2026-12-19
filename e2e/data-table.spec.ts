import { expect, test } from "@playwright/test";
import { Effect, Stream } from "effect";
import { Zip } from "effect/encoding";
import { readFile } from "node:fs/promises";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3016";

test("types into a nested Effect UI HTML filter and clears it from the empty state", async ({
  page,
}) => {
  await page.goto(`${origin}/en/docs/data-table`, {
    waitUntil: "networkidle",
  });
  await page.getByRole("tab", { name: "Effect UI HTML", exact: true }).click();

  const demo = page.getByRole("region", { name: "Kitchen sink" });
  const filters = demo.getByRole("button", { name: "Filters", exact: true });
  await filters.scrollIntoViewIfNeeded();
  await filters.press("ArrowDown");
  await page
    .getByRole("menuitem", { name: "Summary", exact: true })
    .press("ArrowRight");

  const value = page.getByRole("textbox", { name: "Value", exact: true });
  await value.click();
  await value.pressSequentially("does not match");
  await value.press("ArrowLeft");
  await value.pressSequentially("!");
  await expect(value).toHaveValue("does not matc!h");
  await page.getByRole("button", { name: "Apply filter", exact: true }).click();
  await page.keyboard.press("Escape");

  const table = demo.getByRole("table");
  await table.getByRole("button", { name: "Clear all filters" }).click();
  await expect(table.getByText("Signup funnel", { exact: true })).toBeVisible();
  await expect(
    table.getByRole("button", { name: "Clear all filters" }),
  ).toBeHidden();
});

for (const renderer of ["React", "Effect UI HTML"] as const) {
  test(`${renderer} downloads the filtered table as PDF and XLSX`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/data-table`);
    await page.getByRole("tab", { name: renderer, exact: true }).click();
    const demo = page.getByRole("region", { name: "Kitchen sink" });
    const table = demo.getByRole("table");
    await expect(
      table.getByText("Signup funnel", { exact: true }),
    ).toBeVisible();

    const search =
      renderer === "React"
        ? demo.getByRole("textbox", { name: "Filter results..." })
        : demo.getByRole("searchbox", { name: "Search" });
    await search.fill("Asset registry");
    await expect(
      table.getByText("Signup funnel", { exact: true }),
    ).toBeHidden();
    await expect(
      table.getByText("Asset registry", { exact: true }),
    ).toBeVisible();

    await table.getByRole("button", { name: "Summary", exact: true }).click();
    await page
      .getByRole("menuitem", { name: "Hide column", exact: true })
      .click();
    await expect(
      table.getByRole("button", { name: "Summary", exact: true }),
    ).toBeHidden();

    const download = async (format: "PDF" | "XLSX") => {
      await demo.getByRole("button", { name: "Export", exact: true }).click();
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("menuitem", { name: format, exact: true }).click(),
      ]);
      expect(file.suggestedFilename()).toBe(`projects.${format.toLowerCase()}`);
      return readFile(await file.path());
    };

    const workbook = await download("XLSX");
    const sheet = await Effect.runPromise(
      Stream.make(new Uint8Array(workbook)).pipe(
        Stream.pipeThroughChannel(Zip.decode()),
        Stream.filter(
          ({ header }) => header.path === "xl/worksheets/sheet1.xml",
        ),
        Stream.flatMap(({ body }) => body.pipe(Stream.decodeText())),
        Stream.runFold(
          () => "",
          (xml, chunk) => xml + chunk,
        ),
      ),
    );
    const cells = await page.evaluate((xml) => {
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      return Array.from(doc.querySelectorAll("row"), (row) =>
        Array.from(row.querySelectorAll("c"), (cell) => cell.textContent),
      );
    }, sheet);
    expect(cells).toHaveLength(2);
    expect(cells[0]).toEqual(expect.arrayContaining(["Project", "Score"]));
    expect(cells[0]).not.toContain("Summary");
    expect(cells[1]).toEqual(
      expect.arrayContaining(["Asset registry — ks-102", "91"]),
    );

    // PDF pages are rasterized; observe the real canvas calls before JPEG encoding.
    const drawn = await page.evaluateHandle(() => {
      const lines: string[] = [];
      // Keep the original method and call it with each canvas context below.
      // oxlint-disable-next-line typescript/unbound-method
      const fillText = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (
        text,
        x,
        y,
        maxWidth,
      ) {
        lines.push(text);
        fillText.call(this, text, x, y, maxWidth);
      };
      return lines;
    });
    const pdf = (await download("PDF")).toString("latin1");
    expect(pdf).toMatch(/^%PDF-1\.4/);
    const xref = pdf.match(/startxref\n(\d+)\n%%EOF/);
    expect(xref).not.toBeNull();
    expect(pdf.slice(Number(xref?.[1]))).toMatch(/^xref\n/);
    const images =
      pdf.match(/\/Filter \/DCTDecode \/Length \d+ >>\nstream\nÿØ/g) ?? [];
    expect(images.length).toBeGreaterThan(1);
    expect(pdf).toContain(`/Count ${images.length} >>`);
    const lines = await drawn.jsonValue();
    expect(lines).toEqual(
      expect.arrayContaining([
        "Project",
        expect.stringMatching(/^Asset registry\b/),
        "91",
      ]),
    );
    expect(lines).not.toContain("Summary");
    expect(lines).not.toContain("Signup funnel");
  });
}
