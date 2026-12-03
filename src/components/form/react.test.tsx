// @vitest-environment jsdom
import { afterEach, expect, it } from "@effect/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { FieldError } from "./react";

afterEach(cleanup);

it("renders field messages without coercing unvalidated values", () => {
  render(
    <FieldError
      errors={[
        { message: "t:Required t:value" },
        { message: { toString: () => "not a message" } },
        null,
      ]}
    />,
  );
  expect(screen.getByRole("alert").textContent).toContain("Required value");
  expect(screen.getByRole("alert").textContent).not.toContain("not a message");
});
