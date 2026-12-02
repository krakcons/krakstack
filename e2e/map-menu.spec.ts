import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

test.beforeEach(async ({ page }) => {
  await page.route("**/maps.googleapis.com/**", (route) => route.abort());
  await page.addInitScript(() => {
    class MapView {
      zoom = 8;
      constructor(element: HTMLElement) {
        element.style.background = "#e4e8e3";
      }
      getZoom = () => this.zoom;
      setZoom = (zoom: number) => {
        this.zoom = zoom;
      };
      setCenter = () => undefined;
      setOptions = () => undefined;
      fitBounds = () => undefined;
    }
    class Overlay {
      constructor(options?: { radius?: number }) {
        if (options?.radius !== undefined)
          document.documentElement.dataset.testMapRadius = String(options.radius);
      }
      setMap = () => undefined;
      setPosition = () => undefined;
      setIcon = () => undefined;
      setCenter = () => undefined;
      setOptions = () => undefined;
      setRadius = (radius: number) => {
        document.documentElement.dataset.testMapRadius = String(radius);
      };
      getBounds = () => ({
        toJSON: () => ({ north: 44, south: 43, east: -79, west: -80 }),
      });
    }
    Object.assign(window, {
      google: {
        maps: {
          Map: MapView,
          Marker: Overlay,
          Circle: Overlay,
          event: {
            addListener: () => ({ remove: () => undefined }),
            clearInstanceListeners: () => undefined,
          },
        },
      },
    });
  });
});

for (const locale of ["en", "fr"]) {
  for (const width of [390, 1440]) {
    test(`inline map menu drafts and suggestion styling in ${locale}, ${width}px`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${origin}/${locale}/docs/map-menu`);
      await page.locator('[data-example="map-menu"] input[type="password"]').fill("map-test-key");
      const example = page.locator('[data-example="map-menu-inline"]');
      const input = example.getByRole("combobox", {
        name: locale === "fr" ? "Ville ou adresse" : "City or address",
      });
      const selectCalgary = async () => {
        await input.fill("Cal");
        const suggestion = example.getByRole("option", {
          name: "Calgary, Alberta, Canada",
        });
        await expect(suggestion.locator("svg")).toHaveCSS("color", "rgb(245, 100, 118)");
        const title = suggestion.getByText("Calgary", { exact: true });
        const details = suggestion.getByText("Alberta, Canada", {
          exact: true,
        });
        await expect(details).toHaveClass(/text-muted-foreground/);
        const titleBounds = await title.boundingBox();
        const detailBounds = await details.boundingBox();
        expect(detailBounds?.y).toBeGreaterThan((titleBounds?.y ?? 0) + (titleBounds?.height ?? 0));
        await input.press("ArrowDown");
        await input.press("Enter");
        await expect(input).toHaveValue("Calgary, Alberta, Canada");
      };
      await expect(input).toHaveValue("Toronto, Ontario, Canada");
      await expect(example.getByRole("region")).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(example.getByRole("combobox")).toHaveCount(1);
      await selectCalgary();
      await expect(example.getByRole("status")).toContainText("Toronto");
      await example
        .getByRole("button", {
          name: locale === "fr" ? "Annuler" : "Cancel",
          exact: true,
        })
        .click();
      await expect(input).toHaveValue("Toronto, Ontario, Canada");
      await selectCalgary();
      await example
        .getByRole("button", {
          name: locale === "fr" ? "Utiliser ce lieu" : "Use this location",
          exact: true,
        })
        .click();
      await expect(example.getByRole("status")).toContainText("Calgary");
      await expect(input).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await input.fill("Tor");
      await example
        .getByRole("button", {
          name: locale === "fr" ? "Annuler" : "Cancel",
          exact: true,
        })
        .click();
      await expect(input).toHaveValue("Calgary, Alberta, Canada");
      await example.screenshot({
        path: testInfo.outputPath(`inline-${locale}-${width}.png`),
      });
    });
  }
}

for (const locale of ["en", "fr"]) {
  for (const theme of ["light", "dark"]) {
    for (const [width, height] of [
      [320, 740],
      [390, 844],
      [740, 390],
      [1440, 900],
    ]) {
      test(`map menu modes and drafts in ${locale}, ${theme}, ${width}x${height}`, async ({
        page,
      }, testInfo) => {
        await page.setViewportSize({
          width: width ?? 390,
          height: height ?? 844,
        });
        await page.goto(`${origin}/${locale}/docs/map-menu`);
        await page.evaluate(
          (dark) => document.documentElement.classList.toggle("dark", dark),
          theme === "dark",
        );
        const example = page.locator('[data-example="map-menu"]');
        await example.locator('input[type="password"]').fill("map-test-key");
        const open = () =>
          example
            .getByRole("button", {
              name: locale === "fr" ? "Choisir un lieu" : "Choose a location",
              exact: true,
            })
            .click();
        await open();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        const input = dialog.getByRole("combobox", {
          name: locale === "fr" ? "Ville ou adresse" : "City or address",
          exact: true,
        });
        await expect(input).toHaveCSS("height", "50px");
        await expect(dialog.locator('[data-slot="map-menu-current"]')).toHaveCSS("height", "50px");
        const bounds = await dialog.boundingBox();
        expect(bounds?.width).toBeLessThanOrEqual(840);
        expect(bounds?.y).toBeGreaterThanOrEqual(-1);
        expect((bounds?.y ?? 0) + (bounds?.height ?? 0)).toBeLessThanOrEqual((height ?? 900) + 1);
        const action = dialog.locator('[data-slot="map-menu-confirm"]');
        await expect(action).toHaveCSS("background-color", "oklch(0.9247 0.0524 66.1732)");
        await expect(dialog.locator('[data-slot="dialog-footer"]')).toHaveCSS(
          "border-top-width",
          "0px",
        );
        await expect(dialog.locator('[data-slot="dialog-footer"]')).toHaveCSS(
          "background-color",
          "rgba(0, 0, 0, 0)",
        );
        const radius = dialog.getByRole("combobox", {
          name: locale === "fr" ? "Rechercher dans un rayon de" : "Search within",
          exact: true,
        });
        await expect(radius).toContainText("100 Km");
        await expect(radius).toHaveCSS("height", "44px");
        await radius.click();
        await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(12);
        const popup = page.locator("[data-map-menu-radius-popup]");
        await expect
          .poll(async () => {
            const trigger = await radius.boundingBox();
            const menu = await popup.boundingBox();
            return Math.abs((menu?.width ?? 0) - (trigger?.width ?? 0));
          })
          .toBeLessThan(2);
        const popupBounds = await popup.boundingBox();
        expect(popupBounds?.x).toBeGreaterThanOrEqual(0);
        expect((popupBounds?.y ?? 0) + (popupBounds?.height ?? 0)).toBeLessThanOrEqual(
          (height ?? 900) + 1,
        );
        if (width === 390 || width === 1440)
          await page.screenshot({
            path: testInfo.outputPath(`radius-options-${width}.png`),
            animations: "disabled",
          });
        await page.getByRole("option", { name: "50 Km", exact: true }).click();
        await expect(radius).toContainText("50 Km");
        await expect(page.locator("html")).toHaveAttribute("data-test-map-radius", "50000");
        await radius.focus();
        await page.keyboard.press("ArrowDown");
        await expect(popup).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(popup).toBeHidden();
        await expect(radius).toBeFocused();
        await expect(dialog).toBeVisible();
        const originalY = (await radius.boundingBox())?.y;
        await input.fill("Cal");
        const suggestions = dialog.getByRole("listbox");
        await expect(suggestions).toBeVisible();
        await expect(suggestions).toHaveCSS("position", "absolute");
        expect((await radius.boundingBox())?.y).toBe(originalY);
        await input.press("ArrowDown");
        await input.press("Enter");
        await expect(input).toHaveValue("Calgary, Alberta, Canada");
        await expect(dialog.locator('[data-slot="map-menu-provenance"]')).toHaveCount(0);
        await radius.click();
        await page.getByRole("option", { name: "2 Km", exact: true }).click();
        await dialog
          .getByRole("button", {
            name: locale === "fr" ? "Annuler" : "Cancel",
            exact: true,
          })
          .click();
        await expect(dialog).toHaveCount(0);
        await open();
        await expect(input).toHaveValue("Toronto, Ontario, Canada");
        await expect(radius).toContainText("100 Km");
        const canvas = dialog.locator('[data-slot="map-menu-canvas"]');
        await canvas.scrollIntoViewIfNeeded();
        const mapBounds = await canvas.boundingBox();
        const footerBounds = await dialog.locator('[data-slot="dialog-footer"]').boundingBox();
        expect(mapBounds?.height).toBeGreaterThanOrEqual(180);
        expect((mapBounds?.y ?? 0) + (mapBounds?.height ?? 0)).toBeLessThanOrEqual(
          (footerBounds?.y ?? 0) + 1,
        );
        if (width === 390 || width === 1440)
          await page.screenshot({
            path: testInfo.outputPath(`picker-${width}.png`),
            fullPage: false,
          });
        await radius.click();
        await page.getByRole("option", { name: "50 Km", exact: true }).click();
        await action.click();
        await expect(dialog).toHaveCount(0);
        await expect(example.getByRole("status")).toContainText("50 km");
        await example
          .getByRole("button", {
            name: locale === "fr" ? "Choisir une épingle" : "Choose a pinpoint",
            exact: true,
          })
          .click();
        await expect(dialog).toBeVisible();
        await expect(radius).toHaveCount(0);
        await expect(dialog.getByRole("combobox")).toHaveCount(1);
        await expect(input).toHaveValue("Toronto, Ontario, Canada");
        await input.fill("Cal");
        await expect(dialog.getByRole("listbox")).toBeVisible();
        await input.press("ArrowDown");
        await input.press("Enter");
        await expect(input).toHaveValue("Calgary, Alberta, Canada");
        await expect(
          dialog.getByRole("button", {
            name: locale === "fr" ? "Afficher la zone sélectionnée" : "Show selected area",
          }),
        ).toHaveCount(0);
        await dialog
          .getByRole("button", {
            name: locale === "fr" ? "Utiliser ce lieu" : "Use this location",
            exact: true,
          })
          .click();
        await expect(dialog).toHaveCount(0);
        await expect(example.getByRole("status")).toContainText("Calgary");
        await expect(example.getByRole("status")).not.toContainText("km");
      });
    }
  }
}
