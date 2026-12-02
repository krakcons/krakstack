// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { LocaleSwitcher } from "./react";

afterEach(cleanup);

it("delegates interface language changes to the caller", async () => {
  const onLocaleChange = vi.fn();
  render(
    <LocaleSwitcher
      locale="fr"
      locales={["en", "fr"]}
      onLocaleChange={onLocaleChange}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Changer de langue" }));

  const english = await screen.findByRole("menuitemradio", { name: "English" });
  expect(english.getAttribute("aria-checked")).toBe("false");
  fireEvent.click(english);
  expect(onLocaleChange).toHaveBeenCalledExactlyOnceWith("en");
});
