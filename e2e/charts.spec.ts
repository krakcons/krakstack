import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3003";

test("both chart previews respond to the app theme without remounting", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const response = await page.goto(`${origin}/en/docs/charts`);
  expect(response?.status()).toBe(200);
  const preview = page.locator("[data-markdown-preview-tabs]");
  for (const platform of ["React", "Effect UI HTML"]) {
    await preview.getByRole("tab", { name: platform, exact: true }).click();
    const panel = preview.getByRole("tabpanel", {
      name: platform,
      exact: true,
    });
    const chart = panel.getByRole("img", {
      name: "September spending by category",
    });
    await expect(chart).toBeVisible();
    const bar = chart.locator('[fill="var(--chart-1)"]').first();
    await expect(bar).toBeVisible();
    const before = await bar.evaluate((node) => getComputedStyle(node).fill);
    const node = await bar.elementHandle();
    await panel.evaluate((element) =>
      element.style.setProperty("--chart-1", "rgb(1, 2, 3)"),
    );
    expect(before).not.toBe("rgb(1, 2, 3)");
    await expect(bar).toHaveCSS("fill", "rgb(1, 2, 3)");
    expect(await node?.evaluate((element) => element.isConnected)).toBe(true);
  }
});

for (const [value, name] of [
  ["react", "React"],
  ["html", "Effect UI HTML"],
]) {
  test(`${name} can replay charts and update data in place`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page
      .context()
      .addCookies([{ name: "krakstack_docs_platform", value, url: origin }]);
    await page.goto(`${origin}/en/docs/charts`);
    const panel = page
      .locator("[data-markdown-preview-tabs]")
      .getByRole("tabpanel", { name, exact: true });
    const chart = panel.getByRole("img", {
      name: "September spending by category",
    });
    await expect(chart).toBeVisible();
    const stacked = panel.getByRole("img", {
      name: /^Daily spending by category \(stacked bars\b/,
    });
    const bottom = stacked.locator('[fill="var(--chart-1)"]').first();
    const next = stacked.locator('[fill="var(--chart-2)"]').first();
    await expect(bottom).toBeVisible();
    await expect(next).toBeVisible();
    const [bottomBox, nextBox] = await Promise.all([
      bottom.boundingBox(),
      next.boundingBox(),
    ]);
    expect(nextBox!.x).toBeCloseTo(bottomBox!.x);
    expect(nextBox!.y + nextBox!.height).toBeCloseTo(bottomBox!.y, 1);
    const motion = panel.getByRole("combobox", { name: "Motion" });
    await motion.press("ArrowDown");
    await page.getByRole("option", { name: "None", exact: true }).click();
    await expect(motion).toContainText("None");

    const original = await chart.evaluateHandle((svg) => svg.parentElement!);
    await panel.getByRole("button", { name: "Rerender charts" }).click();
    await expect
      .poll(() => original.evaluate((host) => host.isConnected))
      .toBe(false);

    const host = await chart.evaluateHandle((svg) => svg.parentElement!);
    const bar = chart.locator('[fill="var(--chart-1)"]').first();
    const barHeight = () =>
      bar.evaluate((element) => element.getBoundingClientRect().height);
    const initialHeight = await barHeight();
    expect(initialHeight).toBeGreaterThan(0);
    const live = panel.getByRole("button", { name: "Live data" });
    await live.click();
    await expect(live).toHaveAttribute("aria-pressed", "true");
    await expect.poll(barHeight).not.toBe(initialHeight);
    expect(await host.evaluate((element) => element.isConnected)).toBe(true);
    await live.click();
    await expect(live).toHaveAttribute("aria-pressed", "false");
  });
}
