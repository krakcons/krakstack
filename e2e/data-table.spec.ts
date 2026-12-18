import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3016";

test("types into a nested Effect UI HTML filter and clears it from the empty state", async ({
  page,
}) => {
  await page.goto(`${origin}/en/docs/data-table`, {
    waitUntil: "networkidle",
  });
  await page.getByRole("tab", { name: "Effect UI HTML", exact: true }).click();

  const demo = page.getByRole("region", { name: "Kitchen sink" });
  const filters = demo.getByRole("menuitem", { name: "Filters", exact: true });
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
