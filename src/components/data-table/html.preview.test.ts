// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { Effect } from "effect";
import { TestClock } from "effect/testing";
import { BrowserHost } from "effect/ui/html";
import { Preview } from "./html/preview";
import { DataTable } from "./html";
import { tablePreviewQuery } from "./query.preview";

it.effect(
  "replaces initial loading with rows and preserves them on refresh",
  () =>
    Effect.scoped(
      Effect.gen(function* () {
        const target = document.body.appendChild(document.createElement("div"));
        yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
        const props = {
          label: "Projects",
          columnDefs: [{ id: "name", headerName: "Name", type: "text" }],
          rowData: [],
          status: { loading: true, estimatedRows: 5 },
        } as const;
        const root = yield* BrowserHost.mountEffect(DataTable, props, target, {
          head: false,
        });
        yield* root.adopted;
        const view = within(target);
        const table = view.getByRole("table", { name: "Projects" });
        expect(table.getAttribute("aria-busy")).toBe("true");
        expect(
          table.querySelectorAll(
            'tr[data-table-slot="loading"][aria-hidden="true"]',
          ),
        ).toHaveLength(5);
        expect(view.getByText("Loading...").getAttribute("role")).toBe(
          "status",
        );

        const ready = {
          ...props,
          rowData: [{ id: "a", label: "Alpha", cells: { name: "Alpha" } }],
        };
        root.setProps({ ...ready, status: { loading: false } });
        const row = yield* Effect.promise(() =>
          view.findByRole("row", { name: "Alpha" }),
        );
        expect(table.hasAttribute("aria-busy")).toBe(false);
        expect(table.querySelector('[data-table-slot="loading"]')).toBeNull();

        root.setProps(ready);
        yield* Effect.promise(() => view.findByText("Updating…"));
        expect(view.getByRole("row", { name: "Alpha" })).toBe(row);
        expect(table.getAttribute("aria-busy")).toBe("true");
      }),
    ),
);

it.effect("resizes the table and column together, then resets the width", () =>
  Effect.scoped(
    Effect.gen(function* () {
      const target = document.body.appendChild(document.createElement("div"));
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
          target.remove();
          localStorage.removeItem("data-table:/:resize-test:table:ui");
        }),
      );
      const root = yield* BrowserHost.mountEffect(
        DataTable,
        {
          label: "Resizable",
          columnDefs: [
            {
              id: "resize-test",
              headerName: "Width",
              type: "text",
              width: 180,
              minWidth: 160,
              maxWidth: 240,
            },
          ],
          rowData: [{ id: "a", label: "A", cells: { "resize-test": "Test" } }],
        },
        target,
        { head: false },
      );
      yield* root.adopted;
      const view = within(target);
      const handle = view.getByRole("separator", {
        name: "Resize column: Width",
      });
      const header = view.getByRole("columnheader", { name: "Width" });
      const dispatch = (type: string, x: number, pointerId = 1) => {
        const event = new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          clientX: x,
          button: 0,
        });
        Object.defineProperties(event, {
          pointerId: { value: pointerId },
          pointerType: { value: "mouse" },
        });
        fireEvent(handle, event);
      };
      fireEvent.keyDown(handle, { key: "ArrowRight" });
      yield* Effect.promise(() =>
        waitFor(() => expect(header.style.width).toBe("188px")),
      );
      dispatch("pointerdown", 100);
      dispatch("pointermove", 130, 2);
      expect(header.style.width).toBe("188px");
      dispatch("pointermove", 130);
      yield* Effect.promise(() =>
        waitFor(() => expect(header.style.width).toBe("218px")),
      );
      dispatch("pointermove", 200);
      yield* Effect.promise(() =>
        waitFor(() => expect(handle.getAttribute("aria-valuenow")).toBe("240")),
      );
      expect(view.getByRole("table").style.minWidth).toBe("240px");
      dispatch("pointerup", 200);
      dispatch("pointermove", 80);
      expect(header.style.width).toBe("240px");
      fireEvent.doubleClick(handle);
      yield* Effect.promise(() =>
        waitFor(() => expect(header.style.width).toBe("180px")),
      );
      expect(
        view
          .getByRole("button", { name: "Width" })
          .getAttribute("aria-expanded"),
      ).toBe("false");
    }),
  ),
);

it.effect(
  "loads query state from the preview host and emits changes back to it",
  () =>
    Effect.scoped(
      Effect.gen(function* () {
        const target = document.body.appendChild(document.createElement("div"));
        yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
        const state = { page: 0, pageSize: 100, globalFilter: "Signup" };
        const requested: object[] = [];
        let source: EventTarget | null = null;
        const publish = (query: typeof state) =>
          source?.dispatchEvent(
            new CustomEvent(tablePreviewQuery.state, { detail: query }),
          );
        target.addEventListener(tablePreviewQuery.read, (event) => {
          source = event.target;
          publish(state);
        });
        target.addEventListener(tablePreviewQuery.change, (event) => {
          if (event instanceof CustomEvent) requested.push(event.detail);
        });
        const root = yield* BrowserHost.mountEffect(Preview, {}, target, {
          head: false,
        });
        yield* root.adopted;
        yield* Effect.promise(() =>
          within(target).findByDisplayValue("Signup"),
        );
        const field =
          within(target).getByDisplayValue<HTMLInputElement>("Signup");
        const view = within(target);
        const toggle = view.getByRole("button", { name: "Simulate loading" });
        const empty = view.getByRole("button", {
          name: "Simulate empty state",
        });
        const error = view.getByRole("button", { name: "Simulate error" });
        const refresh = view.getByRole("button", { name: "Refresh" });
        const table = view.getByRole("table", { name: "Kitchen sink" });
        const signup = within(table).getByText("Signup funnel");
        fireEvent.click(refresh);
        yield* Effect.promise(() => view.findByText("Updating…"));
        expect(within(table).getByText("Signup funnel")).toBe(signup);
        expect(refresh.getAttribute("aria-busy")).toBe("true");
        yield* TestClock.adjust("1500 millis");
        yield* Effect.promise(() =>
          waitFor(() => expect(refresh.hasAttribute("aria-busy")).toBe(false)),
        );
        expect(within(table).getByText("Signup funnel")).toBe(signup);

        publish({ ...state, globalFilter: "unmatched" });
        yield* Effect.promise(() =>
          within(table).findByText(
            "Try a different search or adjust your filters.",
          ),
        );
        expect(
          within(table).queryByRole("button", { name: "Backlog" }),
        ).toBeNull();
        publish(state);
        yield* Effect.promise(() => within(table).findByText("Signup funnel"));

        fireEvent.click(toggle);
        yield* Effect.promise(() =>
          waitFor(() => expect(table.getAttribute("aria-busy")).toBe("true")),
        );
        expect(within(table).queryByText("Signup funnel")).toBeNull();
        fireEvent.click(empty);
        yield* Effect.promise(() =>
          within(table).findByText("No results found"),
        );
        expect(toggle.getAttribute("aria-pressed")).toBe("false");
        expect(empty.getAttribute("aria-pressed")).toBe("true");
        fireEvent.click(error);
        const alert = yield* Effect.promise(() =>
          within(table).findByRole("alert"),
        );
        expect(
          within(alert).getByText("Could not load projects."),
        ).toBeTruthy();
        expect(error.getAttribute("aria-pressed")).toBe("true");
        expect(empty.getAttribute("aria-pressed")).toBe("false");
        expect(within(table).queryByText("Signup funnel")).toBeNull();
        fireEvent.click(error);
        yield* Effect.promise(() => within(table).findByText("Signup funnel"));
        expect(error.getAttribute("aria-pressed")).toBe("false");

        fireEvent.click(error);
        const retry = yield* Effect.promise(() =>
          within(table).findByRole("button", { name: "Try again" }),
        );
        retry.focus();
        fireEvent.click(retry);
        yield* Effect.promise(() =>
          waitFor(() => expect(document.activeElement).toBe(error)),
        );
        expect(table.getAttribute("aria-busy")).toBe("true");
        expect(within(table).queryByText("Signup funnel")).toBeNull();
        expect(within(table).queryByRole("alert")).toBeNull();
        yield* TestClock.adjust("1500 millis");
        yield* Effect.promise(() => within(table).findByText("Signup funnel"));
        expect(field.value).toBe("Signup");
        for (const value of ["B", "Bil", "Billing"]) {
          fireEvent.input(field, { target: { value } });
          expect(field.value).toBe(value);
        }
        expect(requested).toEqual([]);
        yield* TestClock.adjust("250 millis");
        yield* Effect.promise(() =>
          waitFor(() =>
            expect(requested).toEqual([{ ...state, globalFilter: "Billing" }]),
          ),
        );
        expect(field.value).toBe("Billing");
        fireEvent.input(field, { target: { value: "Billing dashboard" } });
        publish({ ...state, globalFilter: "Billing" });
        expect(field.value).toBe("Billing dashboard");
        publish({ ...state, globalFilter: "Release" });
        yield* Effect.promise(() =>
          within(target).findByDisplayValue("Release"),
        );
        yield* TestClock.adjust("250 millis");
        expect(requested).toEqual([{ ...state, globalFilter: "Billing" }]);
      }),
    ),
);
