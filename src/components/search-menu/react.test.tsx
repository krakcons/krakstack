// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { SearchMenu } from "./react";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("lets an embedded menu opt out of the global shortcut without disabling its trigger", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );

  render(
    <>
      <SearchMenu
        title="Site search"
        placeholder="Search the site"
        groups={[]}
      />
      <SearchMenu
        title="Demo search"
        placeholder="Search the demo"
        groups={[]}
        enableShortcut={false}
      />
    </>,
  );

  fireEvent.keyDown(document, { key: "k", ctrlKey: true });
  expect(
    await screen.findByRole("dialog", { name: "Site search" }),
  ).toBeDefined();
  expect(screen.queryByRole("dialog", { name: "Demo search" })).toBeNull();

  fireEvent.keyDown(document, { key: "k", ctrlKey: true });
  fireEvent.click(
    await screen.findByRole("button", { name: "Search the demo" }),
  );
  expect(
    await screen.findByRole("dialog", { name: "Demo search" }),
  ).toBeDefined();
});

it("opens only the embedded menu when its focused trigger receives the shortcut", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  render(
    <>
      <SearchMenu title="Site search" groups={[]} />
      <SearchMenu
        title="Demo search"
        placeholder="Search the demo"
        groups={[]}
        shortcutScope="trigger"
      />
    </>,
  );
  const trigger = screen.getByRole("button", { name: "Search the demo" });
  trigger.focus();
  fireEvent.keyDown(trigger, { key: "k", metaKey: true });
  expect(
    await screen.findByRole("dialog", { name: "Demo search" }),
  ).toBeDefined();
  expect(screen.queryByRole("dialog", { name: "Site search" })).toBeNull();
});
