// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { IconInput } from "./react";

vi.mock("@iconify/react", () => ({ Icon: () => null }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("IconInput", () => {
  it("searches the chosen collection and shows unprefixed results", async () => {
    const fetchIcons = vi.fn((_request: RequestInfo | URL) =>
      Promise.resolve(
        Response.json({ icons: ["lucide:circle", "other:circle-extra"] }),
      ),
    );
    vi.stubGlobal("fetch", fetchIcons);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(288);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(320);
    render(
      <IconInput value="circle-help" onValueChange={() => {}} locale="en" />,
    );
    const trigger = screen.getByRole("combobox", { name: "Select icon" });
    fireEvent.click(trigger);
    const input = await screen.findByPlaceholderText("Search icons");
    expect(fetchIcons).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "circle" } });
    const option = await screen.findByRole("option");
    expect(option.textContent).toContain("circle");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    const request = fetchIcons.mock.calls[0]?.[0];
    expect(String(request)).toContain("prefix=lucide");
    expect(String(request)).toContain("query=circle");
  });
});
