// @vitest-environment jsdom

import { expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { PermissionsInput } from "./react";

afterEach(cleanup);

it("lets the host control selection and keeps bulk actions scoped to the supplied options", () => {
  const onChange = vi.fn();
  const props = {
    title: "Permissions",
    selectAllLabel: "Select all",
    clearAllLabel: "Clear all",
    groups: [
      {
        id: "documents",
        label: "Documents",
        options: [{ id: "read", label: "Read documents" }],
      },
    ],
    onChange,
  };
  const { rerender } = render(<PermissionsInput {...props} selected={{}} />);
  fireEvent.click(screen.getByRole("button", { name: "Documents 0/1" }));
  const read = screen.getByRole("checkbox", { name: "Read documents" });
  fireEvent.click(read);
  expect(onChange).toHaveBeenLastCalledWith({ ids: ["read"], checked: true });
  expect(screen.queryByRole("button", { name: "Clear all" })).toBeNull();

  rerender(
    <PermissionsInput {...props} selected={{ read: true, hidden: true }} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
  expect(onChange).toHaveBeenLastCalledWith({ ids: ["read"], checked: false });
});
