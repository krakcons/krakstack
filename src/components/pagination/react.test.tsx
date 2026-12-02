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

it("omits the page number and disables navigation when results are empty", () => {
  const onPageChange = vi.fn();
  const pageOf = vi.fn(() => "Page 1 of 0");
  render(
    <Pagination
      page={2}
      pageCount={0}
      pageSize={20}
      totalRows={0}
      messages={{ en: { pageOf } }}
      onPageChange={onPageChange}
      onPageSizeChange={() => undefined}
    />,
  );

  expect(screen.getByText("0 results")).toBeDefined();
  expect(screen.queryByText("Page 1 of 0")).toBeNull();
  expect(pageOf).not.toHaveBeenCalled();
  for (const button of screen.getAllByRole<HTMLButtonElement>("button", {
    name: /^Go to .* page$/,
  })) {
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
  }
  expect(onPageChange).not.toHaveBeenCalled();
});
