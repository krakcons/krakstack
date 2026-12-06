// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/dom";
import { Effect, Exit, Scope, Stream } from "effect";
import { Component } from "effect/ui";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import {
  makeMapMenu,
  MapMenuMode,
  MapMenuPresentation,
  SaveMapSelection,
  type MapMenuProps,
  type MapViewportHost,
} from "./html";
import { initialPlace, findPreviewPlaces } from "./index.preview";
import { Preview } from "./html.preview";

const mount = async <A>(
  use: (host: HTMLElement, scope: Scope.Closeable) => Promise<A>,
) => {
  vi.stubGlobal("CSS", {
    escape: (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "\\$&"),
  });
  const previous = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "scrollIntoView",
  );
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
  const host = document.body.appendChild(document.createElement("form"));
  const scope = Scope.makeUnsafe();
  try {
    return await use(host, scope);
  } finally {
    await Effect.runPromise(Scope.close(scope, Exit.void));
    host.remove();
    // Kit restores focus on the next animation frame after the dialog goes away.
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    if (previous)
      Object.defineProperty(HTMLElement.prototype, "scrollIntoView", previous);
    else Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    vi.unstubAllGlobals();
  }
};

describe("Effect HTML MapMenu", () => {
  it("fits and zooms the host map, leaves point mode without radius controls, and releases the canvas", async () => {
    const acquired = vi.fn();
    const released = vi.fn();
    const update = vi.fn();
    const zoom = vi.fn();
    const fit = vi.fn();
    const viewport: MapViewportHost = {
      mount: (node) =>
        Effect.acquireRelease(
          Effect.sync(() => {
            acquired(node);
            return {
              status: Stream.make("ready" as const),
              update: (viewport) => Effect.sync(() => update(viewport)),
              zoom: (direction) => Effect.sync(() => zoom(direction)),
              fitSelection: Effect.sync(fit),
            };
          }),
          () => Effect.sync(released),
        ),
    };
    const Picker = makeMapMenu(viewport).pipe(
      Component.provide(SaveMapSelection.layerFromSave(() => Effect.void)),
    );
    await mount(async (host, scope) => {
      const props: MapMenuProps = {
        presentation: MapMenuPresentation.Inline,
        mode: MapMenuMode.Radius,
        input: initialPlace.label,
        selectedLocation: initialPlace,
        suggestions: [],
        radiusKm: 10,
        locale: "en",
      };
      const root = await Effect.runPromise(
        BrowserHost.mountEffect(Picker, props, host, { head: false }).pipe(
          Scope.provide(scope),
        ),
      );
      const view = within(host);
      fireEvent.click(
        await view.findByRole("button", { name: "Show selected area" }),
      );
      await waitFor(() => expect(fit).toHaveBeenCalledTimes(1));
      fireEvent.click(view.getByRole("button", { name: "Zoom in" }));
      await waitFor(() => expect(zoom).toHaveBeenCalledExactlyOnceWith("in"));
      expect(update).toHaveBeenCalledWith(
        expect.objectContaining({ radiusKm: 10, center: initialPlace.center }),
      );
      root.setProps({
        ...props,
        mode: MapMenuMode.Point,
        radiusKm: undefined,
        input: "editing",
      });
      await waitFor(() =>
        expect(
          view.queryByRole("button", { name: "Show selected area" }),
        ).toBeNull(),
      );
      expect(
        view.queryByRole("combobox", { name: "Search within" }),
      ).toBeNull();
      root.setProps({
        ...props,
        showMap: false,
        confirmation: "selection",
        showCurrentLocation: false,
        canUseCurrentLocation: true,
      });
      await waitFor(() =>
        expect(host.querySelector('[data-slot="map-menu-map"]')).toBeNull(),
      );
      expect(view.queryByRole("button", { name: "Cancel" })).toBeNull();
      expect(
        view.queryByRole("button", { name: "Use my location" }),
      ).toBeNull();
      expect(acquired).toHaveBeenCalledTimes(1);
    });
    expect(released).toHaveBeenCalledTimes(1);
  });

  it("selects a suggestion by keyboard and saves the same shared inline demo draft", async () => {
    await mount(async (host, scope) => {
      await Effect.runPromise(
        BrowserHost.mountEffect(Preview, {}, host, { head: false }).pipe(
          Scope.provide(scope),
        ),
      );
      const view = within(
        screen.getByRole("group", { name: "Choose your location" }),
      );
      const search = view.getByRole<HTMLInputElement>("combobox", {
        name: "City or address",
      });
      search.focus();
      fireEvent.input(search, {
        target: { value: "Cal" },
        inputType: "insertText",
      });
      await view.findByRole("option", {
        name: findPreviewPlaces("Cal")[0]!.label,
      });
      fireEvent.keyDown(search, { key: "ArrowDown" });
      await waitFor(() =>
        expect(search.getAttribute("aria-activedescendant")).toBeTruthy(),
      );
      expect(fireEvent.keyDown(search, { key: "Enter" })).toBe(false);
      await waitFor(() =>
        expect(search.value).toBe("Calgary, Alberta, Canada"),
      );
      fireEvent.click(view.getByRole("button", { name: "Use this location" }));
      await waitFor(() =>
        expect(
          within(host)
            .getAllByRole("status")
            .some((element) => /Calgary/.test(element.textContent ?? "")),
        ).toBe(true),
      );
      await waitFor(() =>
        expect(search.getAttribute("aria-expanded")).toBe("false"),
      );
    });
  });

  it("keeps a failed dialog save open and blocks dismissal while saving", async () => {
    let fail: (() => void) | undefined;
    const save = vi.fn(() =>
      Effect.callback<void, string>((resume) => {
        fail = () => resume(Effect.fail("failed"));
      }),
    );
    const Picker = makeMapMenu({
      mount: () =>
        Effect.succeed({
          status: Stream.make("ready"),
          update: () => Effect.void,
          zoom: () => Effect.void,
          fitSelection: Effect.void,
        }),
    }).pipe(Component.provide(SaveMapSelection.layerFromSave(save)));
    await mount(async (host, scope) => {
      await Effect.runPromise(
        BrowserHost.mountEffect(
          Picker,
          {
            open: true,
            mode: MapMenuMode.Point,
            input: initialPlace.label,
            selectedLocation: initialPlace,
            suggestions: [],
            locale: "en",
          },
          host,
          { head: false },
        ).pipe(Scope.provide(scope)),
      );
      const dialog = await screen.findByRole("dialog");
      const view = within(dialog);
      fireEvent.click(view.getByRole("button", { name: "Use this location" }));
      await waitFor(() =>
        expect(
          view.getByRole<HTMLButtonElement>("button", { name: "Cancel" })
            .disabled,
        ).toBe(true),
      );
      fireEvent.keyDown(dialog, { key: "Escape" });
      expect(save).toHaveBeenCalledExactlyOnceWith({ location: initialPlace });
      fail?.();
      await view.findByText("Your location could not be saved. Try again.");
      expect(view.getByRole<HTMLInputElement>("combobox").value).toBe(
        initialPlace.label,
      );
      expect(
        view.getByRole<HTMLButtonElement>("button", {
          name: "Use this location",
        }).disabled,
      ).toBe(false);
    });
  });
});
