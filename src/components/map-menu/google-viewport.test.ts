// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { vi } from "vitest";
import { googleMapsViewport } from "./google-viewport";

describe("Google Maps viewport", () => {
  it("fits changed radius geometry, preserves manual zoom, and releases all canvas resources", async () => {
    const bounds = { north: 44, south: 42, east: -78, west: -80 };
    const fitBounds = vi.fn();
    const setZoom = vi.fn();
    const detachMarker = vi.fn();
    const detachCircle = vi.fn();
    const removeZoomListener = vi.fn();
    const clear = vi.fn();
    const disconnect = vi.fn();
    let resize: (() => void) | undefined;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    vi.stubGlobal("google", {
      maps: {
        Map: class {
          constructor(container: HTMLElement) {
            container.append(document.createElement("span"));
          }
          getZoom = () => 10;
          setCenter = vi.fn();
          setZoom = setZoom;
          fitBounds = fitBounds;
        },
        Marker: class {
          setMap = detachMarker;
          setIcon = vi.fn();
          setPosition = vi.fn();
        },
        Circle: class {
          setMap = detachCircle;
          setOptions = vi.fn();
          setRadius = vi.fn();
          setCenter = vi.fn();
          getBounds = () => ({ toJSON: () => bounds });
        },
        event: {
          addListener: () => ({ remove: removeZoomListener }),
          clearInstanceListeners: clear,
        },
      },
    });
    let width = 600;
    const node = document.createElement("div");
    Object.defineProperties(node, {
      clientWidth: { get: () => width },
      clientHeight: { value: 320 },
    });
    const painted = () =>
      Effect.promise(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
    try {
      await Effect.runPromise(
        Effect.scoped(
          Effect.gen(function* () {
            const map = yield* googleMapsViewport("test-key").mount(node);
            const viewport = {
              center: { lat: 43.65, lng: -79.38 },
              radiusKm: 100,
              overlayColor: "#f56476",
            };
            yield* map.update(viewport);
            yield* painted();
            expect(fitBounds).toHaveBeenCalledExactlyOnceWith(bounds, 40);
            yield* map.zoom("in");
            expect(setZoom).toHaveBeenCalledExactlyOnceWith(11);
            yield* map.update({ ...viewport, overlayColor: "#863b45" });
            resize?.();
            yield* painted();
            expect(fitBounds).toHaveBeenCalledTimes(1);
            width = 640;
            resize?.();
            yield* painted();
            expect(fitBounds).toHaveBeenCalledTimes(2);
          }),
        ),
      );
      expect(disconnect).toHaveBeenCalledTimes(1);
      expect(removeZoomListener).toHaveBeenCalledTimes(1);
      expect(detachMarker).toHaveBeenCalledExactlyOnceWith(null);
      expect(detachCircle).toHaveBeenCalledExactlyOnceWith(null);
      expect(clear).toHaveBeenCalledTimes(3);
      expect(node.childElementCount).toBe(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
