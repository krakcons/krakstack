// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { Users } from "lucide-react";
import { StatsCard } from "./react";

afterEach(cleanup);

it("keeps host-owned supporting controls interactive", () => {
  const openDetails = vi.fn();
  render(
    <StatsCard
      title="Users"
      value={128}
      description="Active users this month"
      icon={<Users aria-hidden />}
    >
      <button type="button" onClick={openDetails}>
        View breakdown
      </button>
    </StatsCard>,
  );

  fireEvent.click(screen.getByRole("button", { name: "View breakdown" }));
  expect(openDetails).toHaveBeenCalledOnce();
});
