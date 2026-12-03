import { expect, type Page } from "@playwright/test";

export const reactPreview = async (page: Page) => {
  const installation = page
    .getByRole("tablist", { name: "Installation", exact: true })
    .first();
  const packageTab = installation.getByRole("tab").first();
  const commandTab = installation.getByRole("tab").last();
  // Exercise an interactive control before using a server-rendered preview.
  for (const tab of [commandTab, packageTab]) {
    await expect
      .poll(async () => {
        await tab.click();
        return tab.getAttribute("aria-selected");
      })
      .toBe("true");
  }
  return page.getByRole("tabpanel", { name: "React", exact: true });
};
