// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach } from "vitest";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

afterEach(cleanup);

describe("select popup positioning", () => {
  it("anchors menus outside the trigger and removes the arbitrary minimum width", async () => {
    render(
      <Select defaultValue="10" items={[{ value: "10", label: "10" }]}>
        <SelectTrigger aria-label="Page size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="10">10</SelectItem>
        </SelectContent>
      </Select>,
    );
    fireEvent.click(screen.getByRole("combobox"));
    await screen.findByRole("option", { name: "10" });
    const popup = document.querySelector('[data-slot="select-content"]');
    expect(popup?.getAttribute("data-align-trigger")).toBe("false");
    expect(popup?.getAttribute("data-align")).toBe("start");
    expect(popup?.classList.contains("min-w-0")).toBe(true);
    expect(popup?.classList.contains("max-w-(--available-width)")).toBe(true);
    expect(popup?.classList.contains("min-w-36")).toBe(false);
  });

  it("retains explicit selected-item alignment and sizing overrides", async () => {
    render(
      <Select defaultValue="10" items={[{ value: "10", label: "10" }]}>
        <SelectTrigger aria-label="Page size">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger className="min-w-40">
          <SelectItem value="10">10</SelectItem>
        </SelectContent>
      </Select>,
    );
    fireEvent.click(screen.getByRole("combobox"));
    await screen.findByRole("option", { name: "10" });
    const popup = document.querySelector('[data-slot="select-content"]');
    expect(popup?.getAttribute("data-align-trigger")).toBe("true");
    expect(popup?.classList.contains("min-w-40")).toBe(true);
  });
});
