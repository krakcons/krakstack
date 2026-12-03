import { Effect, Queue, Stream } from "effect";
import {
  clampZoom,
  loadGoogleMaps,
  mapOptions,
  mapPinIcon,
  type GoogleMapsApi,
} from "./google-maps";
import type { MapViewport, MapViewportFailure, MapViewportHost } from "./index";
import type { MapMenuViewport } from "./schema";

const origin = { lat: 0, lng: 0 };
export const mapZoomBounds = { min: 3, max: 18 };
const failure = (reason: MapViewportFailure["reason"]): MapViewportFailure => ({
  _tag: "MapViewportFailure",
  reason,
});

const createViewport = (
  element: HTMLElement,
  api: GoogleMapsApi,
  status: Queue.Queue<"ready" | MapViewportFailure>,
  zoom: Queue.Queue<number>,
) => {
  const window = element.ownerDocument.defaultView!;
  const { Map, Marker, Circle, event } = api.maps;
  const { min, max } = mapZoomBounds;
  const map = new Map(element, mapOptions(origin, 4, true, min, max));
  let marker: InstanceType<typeof Marker> | undefined;
  let circle: InstanceType<typeof Circle> | undefined;
  let viewport: MapMenuViewport | undefined;
  let frame = 0;
  const fit = () => {
    const bounds = circle?.getBounds()?.toJSON();
    if (bounds && element.clientWidth && element.clientHeight)
      map.fitBounds(bounds, 40);
  };
  const attempt = (action: () => void) => {
    try {
      action();
    } catch {
      Queue.offerUnsafe(status, failure("load"));
    }
  };
  const scheduleFit = () => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => attempt(fit));
    });
  };
  let width = element.clientWidth;
  let height = element.clientHeight;
  const observer =
    globalThis.ResizeObserver === undefined
      ? undefined
      : new ResizeObserver(() => {
          if (width === element.clientWidth && height === element.clientHeight)
            return;
          width = element.clientWidth;
          height = element.clientHeight;
          if (circle) scheduleFit();
        });
  observer?.observe(element);
  const reportZoom = () => Queue.offerUnsafe(zoom, map.getZoom() ?? 4);
  const zoomListener = event.addListener(map, "zoom_changed", reportZoom);
  reportZoom();
  Queue.offerUnsafe(status, "ready");
  const host: MapViewport = {
    status: Stream.fromQueue(status),
    zoomChanges: Stream.fromQueue(zoom),
    update: (next) =>
      Effect.sync(() =>
        attempt(() => {
          const centerChanged =
            viewport?.center?.lat !== next.center?.lat ||
            viewport?.center?.lng !== next.center?.lng;
          const radiusChanged = viewport?.radiusKm !== next.radiusKm;
          const colorChanged = viewport?.overlayColor !== next.overlayColor;
          if (viewport && !centerChanged && !radiusChanged && !colorChanged)
            return;
          viewport = next;
          const { center, radiusKm, overlayColor } = next;
          if (centerChanged || radiusChanged) {
            map.setCenter(center ?? origin);
            if (!center || radiusKm === null) map.setZoom(center ? 15 : 4);
          }
          if (center) {
            if (!marker)
              marker = new Marker({
                map,
                position: center,
                icon: mapPinIcon(overlayColor),
              });
            else {
              if (centerChanged) marker.setPosition(center);
              if (colorChanged) marker.setIcon(mapPinIcon(overlayColor));
            }
          } else if (marker) {
            marker.setMap(null);
            event.clearInstanceListeners(marker);
            marker = undefined;
          }
          if (center && radiusKm !== null) {
            const style = {
              fillColor: overlayColor,
              fillOpacity: 0.12,
              strokeColor: overlayColor,
              strokeOpacity: 0.82,
              strokeWeight: 2,
            };
            if (!circle)
              circle = new Circle({
                ...style,
                map,
                center,
                radius: radiusKm * 1000,
                clickable: false,
              });
            else {
              if (centerChanged) circle.setCenter(center);
              if (radiusChanged) circle.setRadius(radiusKm * 1000);
              if (colorChanged) circle.setOptions(style);
            }
            if (centerChanged || radiusChanged) scheduleFit();
          } else if (circle) {
            circle.setMap(null);
            event.clearInstanceListeners(circle);
            circle = undefined;
            window.cancelAnimationFrame(frame);
          }
        }),
      ),
    zoom: (direction) =>
      Effect.sync(() =>
        attempt(() => {
          map.setZoom(
            clampZoom(
              (map.getZoom() ?? 4) + (direction === "in" ? 1 : -1),
              min,
              max,
            ),
          );
        }),
      ),
    fitSelection: Effect.sync(() => attempt(fit)),
  };
  return {
    host,
    close: () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      zoomListener.remove();
      if (marker) {
        marker.setMap(null);
        event.clearInstanceListeners(marker);
      }
      if (circle) {
        circle.setMap(null);
        event.clearInstanceListeners(circle);
      }
      event.clearInstanceListeners(map);
      element.replaceChildren();
    },
  };
};

/** The SDK is shared per document; every canvas gets its own scoped overlays and listeners. */
export const googleMapsViewport = (browserKey: string): MapViewportHost => ({
  mount: (element) =>
    Effect.gen(function* () {
      const apiKey = browserKey.trim();
      if (!apiKey) return yield* Effect.fail(failure("configuration"));
      // Wait interruptibly so an SDK callback after unmount cannot create a map.
      const api = yield* Effect.tryPromise({
        try: () => loadGoogleMaps(element.ownerDocument, apiKey),
        catch: () => failure("load"),
      });
      const status = yield* Queue.sliding<"ready" | MapViewportFailure>(1);
      const zoom = yield* Queue.sliding<number>(1);
      const resource = yield* Effect.acquireRelease(
        Effect.try({
          try: () => createViewport(element, api, status, zoom),
          catch: () => {
            element.replaceChildren();
            return failure("load");
          },
        }),
        ({ close }) => Effect.sync(close),
      );
      return resource.host;
    }),
});
