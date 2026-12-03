import { expect, it } from "@effect/vitest";
import { canSelectStep } from "./index";

it("only requests steps that are enabled and not already current", () => {
  const step = { id: "next", label: "Next" };
  expect(canSelectStep(step, "start")).toBe(true);
  expect(canSelectStep(step, "next")).toBe(false);
  expect(canSelectStep({ ...step, disabled: true }, "start")).toBe(false);
});
