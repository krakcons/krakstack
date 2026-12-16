import { expect, test } from "@playwright/test";
import { reactPreview } from "./fixtures/registry-preview";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3016";

for (const platform of ["React", "Effect UI HTML"]) {
  test(`drops and confirms an asset in the ${platform} preview`, async ({
    page,
  }) => {
    await page.goto(`${origin}/en/docs/asset-table`);
    const preview = page.locator("[data-markdown-preview-tabs]");
    const demo =
      platform === "React"
        ? await reactPreview(page)
        : preview
            .getByRole("tabpanel", { name: platform, exact: true })
            .locator("[data-live-preview]");
    if (platform !== "React") {
      const tab = preview.getByRole("tab", { name: platform, exact: true });
      await expect
        .poll(async () => {
          await tab.click();
          return tab.getAttribute("aria-selected");
        })
        .toBe("true");
    }

    const populated = demo.getByRole("region", { name: "Table with files" });
    const empty = demo.getByRole("region", { name: "Empty table" });
    await expect(
      populated.getByText("Guide.pdf", { exact: true }),
    ).toBeVisible();
    const logo = populated.getByRole("row").filter({ hasText: "Logo.png" });
    await logo.getByRole("button", { name: /^Actions/ }).click();
    const editAction = page.getByRole("menuitem", {
      name: "Edit",
      exact: true,
    });
    await expect(editAction).toBeVisible();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await editAction.click();
    const editDialog = page.getByRole("dialog", { name: "Edit", exact: true });
    await expect(editDialog.getByRole("textbox", { name: "Name" })).toHaveValue(
      "Logo.png",
    );
    await editDialog
      .getByRole("button", { name: "Close", exact: true })
      .click();
    await expect(editDialog).toBeHidden();

    const target = empty.getByText("No assets found.", { exact: true });
    await expect(target).toBeVisible();
    await expect(
      empty.getByRole("columnheader", { name: "Name" }),
    ).toBeVisible();
    const dataTransfer = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      transfer.items.add(
        new File(["Preview test"], "Dropped.txt", { type: "text/plain" }),
      );
      return transfer;
    });
    await target.dispatchEvent("dragenter", { dataTransfer });
    await target.dispatchEvent("dragover", { dataTransfer });
    await target.dispatchEvent("drop", { dataTransfer });
    await dataTransfer.dispose();

    const dialog = page.getByRole("dialog", { name: "Upload files" });
    await expect(
      dialog.getByText("Dropped.txt", { exact: true }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Upload", exact: true }).click();
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(empty.getByText("Dropped.txt", { exact: true })).toBeVisible();
    await expect(
      populated.getByText("Dropped.txt", { exact: true }),
    ).toHaveCount(0);
  });
}
