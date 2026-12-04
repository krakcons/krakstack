// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach } from "vitest";
import { Hint } from "./react";

afterEach(cleanup);

const setup = () => {
  render(
    <>
      <Hint content="Keep it short." triggerLabel="Summary help">
        {({ descriptionId }) => (
          <input aria-label="Summary" aria-describedby={descriptionId} />
        )}
      </Hint>
      <button type="button">Outside</button>
    </>,
  );
  const field = screen.getByRole("textbox");
  const trigger = screen.getByRole("button", { name: "Summary help" });
  const content = screen.getByText("Keep it short.");
  const root = field.closest('[data-slot="hint"]')!;
  return { field, trigger, content, root };
};

describe("Hint", () => {
  it("reveals the same persistent description from the field or bulb", () => {
    const { field, trigger, content, root } = setup();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(field.getAttribute("aria-describedby")).toBe(content.id);
    expect(content.className).toContain("data-[state=closed]:invisible");
    fireEvent.pointerEnter(root, { pointerType: "mouse" });
    expect(content.getAttribute("data-state")).toBe("open");
    fireEvent.pointerLeave(root);
    expect(content.getAttribute("data-state")).toBe("closed");
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    expect(content.getAttribute("data-state")).toBe("open");
  });

  it("retains keyboard focus while escaping a field hint, then reopens on new focus", () => {
    const { field, trigger, root } = setup();
    field.focus();
    fireEvent.focus(field);
    fireEvent.pointerEnter(root);
    fireEvent.pointerLeave(root);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(field);
    fireEvent.blur(field, { relatedTarget: screen.getByText("Outside") });
    fireEvent.focus(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("toggles on tap and dismisses outside without submitting its host form", () => {
    const { trigger, root } = setup();
    expect(trigger.getAttribute("type")).toBe("button");
    fireEvent.pointerEnter(root, { pointerType: "touch" });
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    fireEvent.pointerDown(screen.getByText("Outside"));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps the hint visible while moving focus between associated controls", () => {
    const { field, trigger } = setup();
    fireEvent.focus(field);
    fireEvent.blur(field, { relatedTarget: trigger });
    fireEvent.focus(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.blur(trigger, { relatedTarget: screen.getByText("Outside") });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});
