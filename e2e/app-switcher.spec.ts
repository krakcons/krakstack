import { expect, test } from "@playwright/test";

const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3016";

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`HTML app switcher opens without a blank frame (${reducedMotion})`, async ({
    context,
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await context.addCookies([
      { name: "krakstack_docs_platform", value: "html", url: origin },
    ]);
    await page.goto(`${origin}/en/docs/app-switcher`, {
      waitUntil: "networkidle",
    });
    const trigger = page
      .locator("[data-markdown-preview-tabs]")
      .getByRole("tabpanel", { name: /HTML/ })
      .getByRole("button", { name: "Switch application" });
    const popup = page.getByRole("menu", { name: "Switch application" });

    await trigger.evaluate((button) => {
      button.addEventListener(
        "pointerdown",
        () => {
          const menu = document.querySelector(
            '[data-component="app-switcher-content"]',
          );
          const wrapper = menu?.closest("[popover]");
          if (!menu || !wrapper) throw new Error("Missing menu popover");
          let sawStartingFrame = false;
          let blankFrame = false;
          let faded = false;
          const sample = () => {
            if (wrapper.matches(":popover-open")) {
              const opacity = Number(getComputedStyle(menu).opacity);
              sawStartingFrame ||= menu.hasAttribute("data-starting-style");
              blankFrame ||=
                opacity < 1 &&
                getComputedStyle(wrapper).backgroundColor !==
                  "rgba(0, 0, 0, 0)";
              faded ||= opacity > 0 && opacity < 1;
              if (opacity === 1) {
                button.setAttribute(
                  "data-opening-result",
                  JSON.stringify({ sawStartingFrame, blankFrame, faded }),
                );
                return;
              }
            }
            requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
        },
        { once: true, capture: true },
      );
    });

    await trigger.click();
    await expect(trigger).toHaveAttribute(
      "data-opening-result",
      JSON.stringify({
        sawStartingFrame: true,
        blankFrame: false,
        faded: reducedMotion === "no-preference",
      }),
    );
    await expect(popup.getByRole("menuitem").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popup).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}
