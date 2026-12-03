// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, vi } from "vitest";

import { ColorPicker } from "./react";

afterEach(cleanup);

const ControlledPicker = () => {
  const [color, setColor] = useState("#2563EB");
  return <ColorPicker value={color} onValueChange={setColor} />;
};

describe("ColorPicker", () => {
  it("allows typing past shorthand HEX in controlled mode", () => {
    render(<ControlledPicker />);
    const input = screen.getByRole("textbox");
    for (const value of [
      "#",
      "#a",
      "#ab",
      "#abc",
      "#abcd",
      "#abcde",
      "#abcdef",
    ]) {
      fireEvent.change(input, { target: { value } });
      expect(input.getAttribute("value")).toBe(value);
    }
    fireEvent.blur(input);
    expect(input.getAttribute("value")).toBe("#ABCDEF");
  });

  it("normalizes shorthand and never emits invalid or alpha colors", () => {
    const onValueChange = vi.fn();
    render(<ColorPicker onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: " abc " } });
    expect(onValueChange).toHaveBeenLastCalledWith("#AABBCC");
    fireEvent.blur(input);
    expect(input.getAttribute("value")).toBe("#AABBCC");
    for (const value of ["#12", "not a color", "#12345678", ""]) {
      fireEvent.change(input, { target: { value } });
      expect(input.getAttribute("aria-invalid")).toBe("true");
      fireEvent.blur(input);
      expect(input.getAttribute("value")).toBe("#AABBCC");
    }
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("discards incomplete drafts on Escape and external resets", () => {
    const { rerender } = render(<ColorPicker value="#2563EB" />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "#12" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.getAttribute("value")).toBe("#2563EB");
    fireEvent.change(input, { target: { value: "#45" } });
    rerender(<ColorPicker value="#FF0000" />);
    expect(input.getAttribute("value")).toBe("#FF0000");
  });

  it("updates HEX from the native color chooser", () => {
    render(<ControlledPicker />);
    const swatch = screen.getByLabelText("Choose color");
    expect(swatch.getAttribute("type")).toBe("color");
    fireEvent.change(swatch, { target: { value: "#abcdef" } });
    expect(screen.getByRole("textbox").getAttribute("value")).toBe("#ABCDEF");
  });

  it("submits only the HEX field in a surrounding form", () => {
    const { container } = render(
      <form>
        <ColorPicker name="color" />
      </form>,
    );
    expect([...new FormData(container.querySelector("form")!)]).toEqual([
      ["color", "#2563EB"],
    ]);
  });

  it("prevents opening disabled and read-only pickers", () => {
    const { rerender } = render(<ColorPicker disabled />);
    expect(screen.getByRole("textbox").hasAttribute("disabled")).toBe(true);
    expect(screen.getByLabelText("Choose color").hasAttribute("disabled")).toBe(
      true,
    );
    rerender(<ColorPicker readOnly />);
    expect(screen.getByRole("textbox").hasAttribute("readonly")).toBe(true);
    expect(screen.getByLabelText("Choose color").hasAttribute("disabled")).toBe(
      true,
    );
  });
});
