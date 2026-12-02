import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3003";

for (const locale of ["en", "fr"]) {
  const french = locale === "fr";
  test(`rich text keeps selections, variable history, links and block formatting in ${locale}`, async ({
    page,
  }) => {
    await page.goto(`${origin}/${locale}/docs/rich-text-editor`);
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
    const input = demo.getByRole("textbox", { name: "Message", exact: true });
    await input.fill("Hello NAME!");
    // ProseMirror guards against focus-related selection resets. Wait for
    // observable keyboard selection, rather than sleeping through that guard.
    await expect
      .poll(async () => {
        await input.press("ControlOrMeta+A");
        await input.press("ArrowLeft");
        await input.press("Shift+ArrowRight");
        return input.evaluate(() => window.getSelection()?.toString());
      })
      .toBe("H");
    await input.press("ArrowLeft");
    for (let index = 0; index < 6; index++) await input.press("ArrowRight");
    for (let index = 0; index < 4; index++)
      await input.press("Shift+ArrowRight");
    const bold = demo.getByRole("button", {
      name: french ? "Gras" : "Bold",
      exact: true,
    });
    await bold.click();
    await expect(bold).toHaveAttribute("aria-pressed", "true");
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
    await expect(input).not.toContainText("NAME");
    await expect(input).toContainText(french ? "{{Prénom}}" : "{{First name}}");
    await expect(input).toBeFocused();
    await input.press("Backspace");
    await expect(input).not.toContainText("{{");
    await input.press("ControlOrMeta+z");
    await expect(input).toContainText(french ? "{{Prénom}}" : "{{First name}}");
    await input.press("ControlOrMeta+Shift+z");
    await expect(input).not.toContainText("{{");

    await input.fill("Safe link");
    await input.press("ControlOrMeta+A");
    await demo
      .getByRole("button", { name: french ? "Lien" : "Link", exact: true })
      .click();
    const url = demo.getByRole("textbox", {
      name: french ? "URL du lien" : "Link URL",
      exact: true,
    });
    await url.fill("javascript:alert(1)");
    await demo
      .getByRole("button", {
        name: french ? "Appliquer le lien" : "Apply link",
        exact: true,
      })
      .click();
    await expect(url).toHaveAttribute("aria-invalid", "true");
    await url.fill("https://example.com");
    await demo
      .getByRole("button", {
        name: french ? "Appliquer le lien" : "Apply link",
        exact: true,
      })
      .click();
    await expect(
      input.getByRole("link", { name: "Safe link", exact: true }),
    ).toHaveAttribute("href", "https://example.com");
    await expect(input).toBeFocused();
    await input.getByRole("link", { name: "Safe link", exact: true }).click({
      position: { x: 15, y: 8 },
    });
    await expect
      .poll(() => input.evaluate(() => window.getSelection()?.isCollapsed))
      .toBe(true);
    await demo
      .getByRole("button", { name: french ? "Lien" : "Link", exact: true })
      .click();
    await expect(url).toHaveValue("https://example.com");
    await url.fill("https://example.com/updated");
    await demo
      .getByRole("button", {
        name: french ? "Appliquer le lien" : "Apply link",
        exact: true,
      })
      .click();
    await expect(
      input.getByRole("link", { name: "Safe link", exact: true }),
    ).toHaveAttribute("href", "https://example.com/updated");

    await demo
      .getByRole("combobox", {
        name: french ? "Paragraphe" : "Paragraph",
        exact: true,
      })
      .click();
    await page
      .getByRole("option", { name: french ? "Titre" : "Heading", exact: true })
      .click();
    await expect(
      input.getByRole("heading", { name: "Safe link", exact: true }),
    ).toBeVisible();
    await expect(input).toBeFocused();
  });
}
