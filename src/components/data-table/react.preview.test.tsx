// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  stripSearchParams,
} from "@tanstack/react-router";
import { afterEach, vi } from "vitest";

import { AdvancedPreview } from "./react/preview";
import { DEFAULT_PAGE_SIZE, QueryStandard, type QueryType } from "@/lib/query";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

const renderPreview = async (url: string) => {
  const root = createRootRoute({
    search: {
      middlewares: [
        stripSearchParams<{ page?: number; pageSize?: number }>({
          page: 0,
          pageSize: DEFAULT_PAGE_SIZE,
        }),
      ],
    },
  });
  const docs = createRoute({
    getParentRoute: () => root,
    path: "/docs/$",
    validateSearch: QueryStandard,
    component: () => {
      const search = docs.useSearch();
      const navigate = docs.useNavigate();
      return (
        <AdvancedPreview
          search={search}
          onQueryChange={(query) => {
            void navigate({
              search: (previous: QueryType) => ({ ...previous, ...query }),
              replace: true,
              resetScroll: false,
            });
          }}
        />
      );
    },
  });
  const router = createRouter({
    routeTree: root.addChildren([docs]),
    history: createMemoryHistory({
      initialEntries: [url],
    }),
  });
  await act(() => router.load());
  render(<RouterProvider router={router} />);
  return router;
};

describe("DataTable preview", () => {
  it("switches between loading, empty, error, and ready without clearing the active search", async () => {
    await renderPreview("/docs/data-table?globalFilter=Signup");

    const toggle = screen.getByRole("button", { name: "Simulate loading" });
    const empty = screen.getByRole("button", { name: "Simulate empty state" });
    const error = screen.getByRole("button", { name: "Simulate error" });
    const table = screen.getByRole("table");
    expect(within(table).getByText("Signup funnel")).toBeTruthy();

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(table.getAttribute("aria-busy")).toBe("true");
    expect(within(table).queryByText("Signup funnel")).toBeNull();

    fireEvent.click(empty);
    expect(empty.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(table.hasAttribute("aria-busy")).toBe(false);
    expect(within(table).getByText("No results found")).toBeTruthy();

    fireEvent.click(error);
    expect(error.getAttribute("aria-pressed")).toBe("true");
    expect(empty.getAttribute("aria-pressed")).toBe("false");
    const alert = within(table).getByRole("alert");
    expect(within(alert).getByText("Could not load projects.")).toBeTruthy();
    expect(within(table).queryByText("Signup funnel")).toBeNull();

    fireEvent.click(error);
    expect(error.getAttribute("aria-pressed")).toBe("false");
    expect(within(table).getByText("Signup funnel")).toBeTruthy();

    fireEvent.click(error);
    const retry = within(table).getByRole("button", { name: "Try again" });
    retry.focus();
    fireEvent.click(retry);
    expect(table.getAttribute("aria-busy")).toBe("true");
    expect(within(table).queryByText("Signup funnel")).toBeNull();
    expect(within(table).queryByRole("alert")).toBeNull();
    expect(document.activeElement).toBe(error);
    await within(table).findByText("Signup funnel", {}, { timeout: 3000 });
    expect(screen.getByDisplayValue("Signup")).toBeTruthy();
  });

  it("refreshes in place and shows search guidance when no projects match", async () => {
    const router = await renderPreview("/docs/data-table?globalFilter=Signup");
    const table = screen.getByRole("table");
    const row = within(table).getByText("Signup funnel");
    const refresh = screen.getByRole("button", { name: "Refresh" });

    fireEvent.click(refresh);
    expect(refresh.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("Updating…")).toBeTruthy();
    expect(within(table).getByText("Signup funnel")).toBe(row);
    await waitFor(() => expect(refresh.hasAttribute("aria-busy")).toBe(false), {
      timeout: 3000,
    });
    expect(within(table).getByText("Signup funnel")).toBe(row);

    await act(() =>
      router.navigate({ href: "/docs/data-table?globalFilter=unmatched" }),
    );
    expect(
      within(table).getByText("Try a different search or adjust your filters."),
    ).toBeTruthy();
    expect(within(table).queryByRole("button", { name: "Backlog" })).toBeNull();
  });

  it("shows the name of the group whose action was selected", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    await renderPreview("/docs/data-table");

    const backlog = await screen.findByRole("button", { name: "Backlog" });
    fireEvent.click(
      within(backlog.closest("tr")!).getByRole("button", {
        name: "Group actions",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Show group name" }),
    );
    expect(alert).toHaveBeenCalledWith("Group: Backlog");
  });

  it("loads, clears, and navigates filters without adding pagination defaults to the URL", async () => {
    const router = await renderPreview("/docs/data-table?globalFilter=Signup");

    expect(await screen.findByDisplayValue("Signup")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Filter results..." }));

    await waitFor(() => {
      expect(router.state.location.search.globalFilter).toBeUndefined();
      expect(screen.queryByDisplayValue("Signup")).toBeNull();
    });
    expect(router.state.location.searchStr).toBe("");
    expect(
      screen.queryByRole("button", { name: "Filter results..." }),
    ).toBeNull();

    fireEvent.change(screen.getAllByRole("textbox")[0]!, {
      target: { value: "Billing" },
    });
    await waitFor(() =>
      expect(router.state.location.search.globalFilter).toBe("Billing"),
    );
    expect(router.state.location.search).toEqual({ globalFilter: "Billing" });
    await act(() =>
      router.navigate({
        href: "/docs/data-table?globalFilter=Release",
        resetScroll: false,
      }),
    );
    expect(await screen.findByDisplayValue("Release")).toBeTruthy();

    fireEvent.click(screen.getAllByRole("menuitem", { name: "Filters" })[0]!);
    const projectFilter = await screen.findByRole("menuitem", {
      name: "Project",
    });
    expect(projectFilter.getAttribute("aria-description")).toBeNull();
    fireEvent.click(projectFilter);
    fireEvent.change(await screen.findByLabelText("Value"), {
      target: { value: "unmatched" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
    await waitFor(() =>
      expect(router.state.location.search).toEqual({
        globalFilter: "Release",
        filters: [
          {
            id: "name",
            kind: "text",
            operator: "contains",
            value: "unmatched",
          },
        ],
      }),
    );
    expect(projectFilter.getAttribute("aria-description")).toBe(
      "Filter applied",
    );
    fireEvent.keyDown(screen.getByLabelText("Value"), { key: "Escape" });
    fireEvent.click(
      await within(screen.getByRole("table")).findByRole("button", {
        name: "Clear all filters",
      }),
    );
    await waitFor(() =>
      expect(router.state.location.search).toEqual({ globalFilter: "Release" }),
    );
  });
});
