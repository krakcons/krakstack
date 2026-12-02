// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { Pagination } from "./react";

afterEach(cleanup);

it("requests a zero-based page without advancing until the host updates it", () => {
  const onPageChange = vi.fn();
  render(
    <Pagination
      page={0}
      pageCount={4}
      pageSize={20}
      totalRows={65}
      onPageChange={onPageChange}
      onPageSizeChange={() => undefined}
    />,
  );

  const previous = screen.getByRole<HTMLButtonElement>("button", {
    name: "Go to previous page",
  });
  expect(previous.disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Go to next page" }));
  expect(onPageChange).toHaveBeenCalledExactlyOnceWith(1);
  expect(previous.disabled).toBe(true);
});
