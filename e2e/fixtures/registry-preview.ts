import { expect, type Page } from "@playwright/test";

export const reactPreview = async (page: Page) => {
  const preview = page.locator("[data-markdown-preview-tabs]");
  const html = preview.getByRole("tab", {
    name: "Effect UI HTML",
    exact: true,
  });
  if (await html.count()) {
    for (const tab of [
      html,
      preview.getByRole("tab", { name: "React", exact: true }),
    ]) {
      await expect
        .poll(async () => {
          await tab.click();
          return tab.getAttribute("aria-selected");
        })
        .toBe("true");
    }
  }
  return preview
    .getByRole("tabpanel", { name: "React", exact: true })
    .locator("[data-live-preview]");
};
