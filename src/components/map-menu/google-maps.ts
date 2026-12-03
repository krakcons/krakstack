import type { MapMenuPoint as Point } from "./schema";

type MapOptions = {
  center: Point;
  zoom: number;
  clickableIcons: boolean;
  disableDefaultUI: boolean;
  draggable: boolean;
  fullscreenControl: boolean;
  gestureHandling: "auto" | "none";
  keyboardShortcuts: boolean;
  mapTypeControl: boolean;
  maxZoom: number;
  minZoom: number;
  scrollwheel: boolean;
  streetViewControl: boolean;
  zoomControl: boolean;
};
type MapInstance = {
  fitBounds: (bounds: Bounds, padding: number) => void;
  getZoom: () => number | undefined;
  setCenter: (center: Point) => void;
  setOptions: (options: Partial<MapOptions>) => void;
  setZoom: (zoom: number) => void;
};
type Bounds = { north: number; south: number; east: number; west: number };
type Marker = {
  setIcon: (icon?: string) => void;
  setMap: (map: MapInstance | null) => void;
  setPosition: (position: Point) => void;
};
type CircleStyle = {
  fillColor?: string | undefined;
  fillOpacity?: number | undefined;
  strokeColor?: string | undefined;
  strokeOpacity?: number | undefined;
  strokeWeight?: number | undefined;
};
type Circle = {
  getBounds: () => { toJSON: () => Bounds } | undefined;
  setCenter: (center: Point) => void;
  setMap: (map: MapInstance | null) => void;
  setOptions: (options: CircleStyle) => void;
  setRadius: (radiusMeters: number) => void;
};
type Target = MapInstance | Marker | Circle;

export type GoogleMapsApi = {
  maps: {
    Map: new (element: HTMLElement, options: MapOptions) => MapInstance;
    Marker: new (options: {
      icon?: string | undefined;
      map: MapInstance;
      position: Point;
    }) => Marker;
    Circle: new (
      options: CircleStyle & {
        center: Point;
        clickable: boolean;
        map: MapInstance;
        radius: number;
      },
    ) => Circle;
    event: {
      addListener: (
        target: Target,
        name: string,
        handler: () => void,
      ) => { remove: () => void };
      clearInstanceListeners: (target: Target) => void;
    };
  };
};

type BrowserWindow = Window & {
  google?: GoogleMapsApi | undefined;
  __krakStackGoogleMapsInit?: (() => void) | undefined;
};
const scriptId = "krak-stack-google-maps-script";
const callback = "__krakStackGoogleMapsInit";
const loads = new WeakMap<Document, Promise<GoogleMapsApi>>();
const ready = (api: GoogleMapsApi | undefined): api is GoogleMapsApi =>
  Boolean(
    api?.maps?.Map && api.maps.Marker && api.maps.Circle && api.maps.event,
  );

/** Shared by React and HTML. A successful SDK load belongs to the document. */
export const loadGoogleMaps = (
  document: Document,
  apiKey: string,
): Promise<GoogleMapsApi> => {
  const window: BrowserWindow | null = document.defaultView;
  if (!window)
    return Promise.reject(new Error("Google Maps requires a browser."));
  if (ready(window.google)) return Promise.resolve(window.google);
  const previous = loads.get(document);
  if (previous) return previous;
  const promise = new Promise<GoogleMapsApi>((resolve, reject) => {
    const existing = document.getElementById(scriptId);
    const created = document.createElement("script");
    const script = existing ?? created;
    const cleanup = () => {
      window.clearTimeout(timeout);
      script.removeEventListener("error", failed);
      script.removeEventListener("load", loaded);
      window.__krakStackGoogleMapsInit = undefined;
    };
    const failed = () => {
      cleanup();
      script.remove();
      reject(new Error("Google Maps failed to load."));
    };
    const initialized = () => {
      if (!ready(window.google)) return failed();
      cleanup();
      resolve(window.google);
    };
    const loaded = () => {
      if (ready(window.google)) initialized();
    };
    const timeout = window.setTimeout(failed, 30_000);
    window.__krakStackGoogleMapsInit = initialized;
    script.addEventListener("error", failed);
    script.addEventListener("load", loaded);
    if (!existing) {
      created.id = scriptId;
      created.async = true;
      created.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&loading=async&callback=${callback}`;
      document.head.append(created);
    }
  }).catch((error) => {
    loads.delete(document);
    throw error;
  });
  loads.set(document, promise);
  return promise;
};

export const clampZoom = (zoom: number, min: number, max: number) =>
  Math.min(max, Math.max(min, zoom));

export const mapOptions = (
  center: Point,
  zoom: number,
  interactive: boolean,
  minZoom: number,
  maxZoom: number,
): MapOptions => ({
  center,
  zoom: clampZoom(zoom, minZoom, maxZoom),
  clickableIcons: interactive,
  disableDefaultUI: true,
  draggable: interactive,
  fullscreenControl: false,
  gestureHandling: interactive ? "auto" : "none",
  keyboardShortcuts: interactive,
  mapTypeControl: false,
  maxZoom,
  minZoom,
  scrollwheel: interactive,
  streetViewControl: false,
  zoomControl: false,
});

export const mapPinIcon = (color: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="48" viewBox="0 0 40 48"><path d="M20 46s15-14.3 15-27A15 15 0 1 0 5 19c0 12.7 15 27 15 27Z" fill="${color.replace(/[&"'<>]/g, "")}" stroke="white" stroke-width="3"/><circle cx="20" cy="19" r="6" fill="white"/></svg>`)}`;
