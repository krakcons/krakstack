import { expect, test, type Page } from "@playwright/test";
import { reactPreview } from "./fixtures/registry-preview";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3023";
const visit = async (page: Page, locale: string, slug: string) => {
  await page.goto(`${origin}/${locale}/docs/${slug}`);
  return reactPreview(page);
};

test("opening the homepage calendar keeps the page scrolled to the date field", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 750 });
  await page.goto(`${origin}/en/`, { waitUntil: "networkidle" });
  const trigger = page
    .locator("#component-previews")
    .getByRole("button", { name: "Open calendar" });
  await trigger.evaluate((element) =>
    element.scrollIntoView({ block: "center" }),
  );
  const scrollPosition = await page.evaluate(() => scrollY);
  expect(scrollPosition).toBeGreaterThan(750);

  await trigger.click();
  const calendar = page.getByRole("grid");
  await expect(calendar).toBeInViewport();
  await expect(
    calendar.locator('[aria-selected="true"]').getByRole("button"),
  ).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scrollPosition);

  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

for (const locale of ["en", "fr"]) {
  const french = locale === "fr";
  test.describe(locale, () => {
    test.use({
      viewport: { width: french ? 320 : 1280, height: 900 },
      timezoneId: french ? "Pacific/Kiritimati" : "America/Los_Angeles",
    });

    test("Other reveals a focused field and switching options removes stale text", async ({
      page,
    }) => {
      const demo = await visit(page, locale, "select-with-custom-input");
      const select = demo.getByRole("combobox");
      await expect(demo.getByRole("textbox")).toHaveCount(0);
      await select.click();
      await page
        .getByRole("option", {
          name: french ? "Autre (préciser)" : "Other (self-describe)",
          exact: true,
        })
        .click();
      const input = demo.getByRole("textbox", {
        name: french ? "Décrivez votre genre" : "Describe your gender",
        exact: true,
      });
      await expect(input).toBeFocused();
      await input.fill("My own words");
      await select.click();
      await page
        .getByRole("option", {
          name: french ? "Je préfère ne pas répondre" : "Prefer not to say",
          exact: true,
        })
        .click();
      await expect(input).toHaveCount(0);
      await select.click();
      await page
        .getByRole("option", {
          name: french ? "Autre (préciser)" : "Other (self-describe)",
          exact: true,
        })
        .click();
      await expect(input).toHaveValue("");
      await expect(input).toBeFocused();
      await select.focus();
      await select.press("ArrowDown");
      await page.keyboard.press("Home");
      await page.keyboard.press("Enter");
      await expect(select).toContainText(french ? "Femme" : "Woman");
      await expect(input).toHaveCount(0);
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        )
        .toBe(true);
    });

    test("calendar selection stays date-only across time zones, with keyboard access and typed validation", async ({
      page,
    }) => {
      const demo = await visit(page, locale, "date-input");
      const input = demo.getByRole("textbox", {
        name: french ? "Date souhaitée" : "Preferred date",
        exact: true,
      });
      const trigger = demo.getByRole("button", {
        name: french ? "Ouvrir le calendrier" : "Open calendar",
        exact: true,
      });
      await expect(input).toHaveValue("");
      const today = await page.evaluate(() =>
        new Intl.DateTimeFormat("sv-SE", { dateStyle: "short" }).format(),
      );
      await trigger.click();
      const calendar = page.getByRole("grid");
      const highlighted = calendar.locator('[data-today="true"]');
      await expect(highlighted).toHaveAttribute("data-day", today);
      await highlighted.getByRole("button").click();
      await expect(input).toHaveValue(today);
      await expect(trigger).toBeFocused();
      await input.fill("2026-11-12");
      await trigger.click();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");
      await expect(input).toHaveValue("2026-11-13");
      await input.fill("2026-01-01");
      await trigger.click();
      await expect(calendar.locator('[aria-selected="true"]')).toHaveAttribute(
        "data-day",
        "2026-01-01",
      );
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await expect(input).toHaveValue("2026-01-01");
      await input.fill("2026-02-29");
      await expect(input).toHaveAttribute("aria-invalid", "true");
      await expect(input).toHaveValue("2026-02-29");
      await expect
        .poll(() =>
          input.evaluate((element: HTMLInputElement) => element.validity.valid),
        )
        .toBe(false);
      await input.fill("2026-02-28");
      await expect(input).toHaveAttribute("aria-invalid", "false");
      await demo
        .getByRole("button", {
          name: french ? "Effacer la date" : "Clear date",
          exact: true,
        })
        .click();
      await expect(input).toHaveValue("");
      await expect(input).toHaveAttribute("aria-invalid", "false");
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        )
        .toBe(true);
    });
  });
}
