// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { EditingLocaleSwitcher } from "./react";

afterEach(cleanup);

it("reports the editing locale independently of the interface locale", async () => {
  const onValueChange = vi.fn();
  render(
    <EditingLocaleSwitcher
      locale="en"
      locales={["en", "fr"]}
      value="en"
      onValueChange={onValueChange}
    />,
  );
  fireEvent.click(screen.getByRole("combobox"));
  const french = await screen.findByRole("option", { name: "French" });
  fireEvent.keyDown(french, { key: "Enter" });
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("fr");
});
