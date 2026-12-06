// @vitest-environment jsdom

import { afterEach, expect, it, vi } from "@effect/vitest";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { resolveCounterMessages } from "./index";
import { Counter } from "./react";
import { Preview } from "./react.preview";

afterEach(cleanup);

it("a save refreshes only the saved count for the counter that changed", async () => {
  const copy = resolveCounterMessages();
  const view = render(<Preview />);
  const increments = view.getAllByRole("button", { name: copy.increment });
  const counts = view.getAllByRole("status", { name: copy.title });

  expect(counts.map((count) => count.textContent)).toEqual(["0", "5"]);
  fireEvent.click(increments[0]!);
  expect(counts.map((count) => count.textContent)).toEqual(["1", "5"]);
  await waitFor(() => expect(view.getAllByText(copy.notSaved)).toHaveLength(2));
  fireEvent.click(view.getAllByRole("button", { name: copy.save })[0]!);
  await view.findByText(copy.saved(1));
  expect(view.getAllByText(copy.notSaved)).toHaveLength(1);
});

it("uses the latest save callback without resetting the draft count", async () => {
  const copy = resolveCounterMessages();
  const first = vi.fn(async () => {});
  const latest = vi.fn(async () => {});
  const view = render(<Counter counterId="binding-test" onSave={first} />);
  fireEvent.click(view.getByRole("button", { name: copy.increment }));

  view.rerender(<Counter counterId="binding-test" onSave={latest} />);
  expect(view.getByRole("status", { name: copy.title }).textContent).toBe("1");
  fireEvent.click(view.getByRole("button", { name: copy.save }));

  await waitFor(() =>
    expect(latest).toHaveBeenCalledWith({
      counterId: "binding-test",
      count: 1,
    }),
  );
  expect(first).not.toHaveBeenCalled();
});
