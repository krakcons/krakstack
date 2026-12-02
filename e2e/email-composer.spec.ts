import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3003";

for (const locale of ["en", "fr"]) {
  const french = locale === "fr";
  test(`email composer continuously previews edits and variables in ${locale}`, async ({
    page,
  }) => {
    await page.goto(`${origin}/${locale}/docs/email-composer`);
    const code = page.getByRole("tab", { name: "Code", exact: true });
    await expect
      .poll(async () => {
        await code.click();
        return code.getAttribute("aria-selected");
      })
      .toBe("true");
    await page
      .getByRole("tab", { name: french ? "Aperçu" : "Preview", exact: true })
      .click();
    const demo = page.getByRole("tabpanel", {
      name: french ? "Aperçu" : "Preview",
      exact: true,
    });
    const input = demo.getByRole("textbox", {
      name: french ? "Message du courriel" : "Email message",
      exact: true,
    });
    const preview = french ? "Aperçu du courriel" : "Email preview";
    await expect(
      page.frameLocator(`iframe[title="${preview}"]`).getByRole("heading"),
    ).toBeVisible();
    await expect(demo.getByRole("button", { name: /Export/ })).toHaveCount(0);
    await input.fill("Email for visual review");
    // The demo starts with a heading. Write a body paragraph so React Email's
    // plain-text serializer does not apply its normal uppercase heading style.
    await demo
      .getByRole("combobox", {
        name: french ? "Paragraphe" : "Paragraph",
        exact: true,
      })
      .click();
    await page
      .getByRole("option", {
        name: french ? "Paragraphe" : "Paragraph",
        exact: true,
      })
      .click();
    await input.press("ControlOrMeta+A");
    const bold = demo.getByRole("button", {
      name: french ? "Gras" : "Bold",
      exact: true,
    });
    await bold.click();
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await expect(
      demo.getByRole("textbox", {
        name: french ? "Courriel en texte brut" : "Plain-text email",
        exact: true,
      }),
    ).toHaveValue(/^Email for visual review\s*$/);
    await expect(
      page
        .frameLocator(`iframe[title="${preview}"]`)
        .getByText("Email for visual review", { exact: true }),
    ).toBeVisible();
    await input.fill("");
    await demo
      .getByRole("button", {
        name: french ? "Insérer une variable" : "Insert variable",
        exact: true,
      })
      .click();
    await page
      .getByRole("menuitem", {
        name: french ? "Prénom" : "First name",
        exact: true,
      })
      .click();
    await expect(input.locator('[data-type="mention"]')).toHaveAttribute(
      "data-id",
      "firstName",
    );
    await expect(
      demo.getByRole("textbox", {
        name: french ? "Courriel en texte brut" : "Plain-text email",
        exact: true,
      }),
    ).toHaveValue(/^Alex\s*$/);
    await expect(
      page.frameLocator(`iframe[title="${preview}"]`).getByText("Alex"),
    ).toBeVisible();
  });
}
