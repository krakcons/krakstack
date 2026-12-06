import { Schema, Struct } from "effect";
import { mapMenuClasses } from "./classes";

export enum MapMenuMode {
  Point = "point",
  Radius = "radius",
}
export enum MapMenuPresentation {
  Dialog = "dialog",
  Inline = "inline",
}

const messageKeys = [
  "title",
  "location",
  "placeholder",
  "clear",
  "close",
  "currentLocation",
  "searchWithin",
  "suggestions",
  "loading",
  "noResults",
  "searchHint",
  "ipNotice",
  "browserNotice",
  "radiusHint",
  "cancel",
  "confirm",
  "confirmError",
] as const;
const MapMenuMessagesSchema = Schema.Record(
  Schema.Literals(messageKeys),
  Schema.String,
);
export type MapMenuMessages = typeof MapMenuMessagesSchema.Type;
const Translations = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(
    Schema.Record(
      Schema.Literals(messageKeys),
      Schema.optionalKey(Schema.String),
    ),
  ),
);

const MapMenuPointSchema = Schema.Struct({
  lat: Schema.Finite,
  lng: Schema.Finite,
}).annotate({ identifier: "MapMenuPoint" });
export type MapMenuPoint = typeof MapMenuPointSchema.Type;
export const MapMenuLocationSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  title: Schema.optional(Schema.String),
  details: Schema.optional(Schema.String),
  center: MapMenuPointSchema,
}).annotate({ identifier: "MapMenuLocation" });
export type MapMenuLocation = typeof MapMenuLocationSchema.Type;

const MapMenuClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(mapMenuClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "MapMenuClassesOverrides" });

export type MapMenuClassesOverrides = typeof MapMenuClassesOverridesSchema.Type;

export const MapMenuSharedPropsSchema = Schema.Struct({
  showMap: Schema.optional(Schema.Boolean),
  confirmation: Schema.optional(Schema.Literals(["explicit", "selection"])),
  showCurrentLocation: Schema.optional(Schema.Boolean),
  classes: Schema.optional(MapMenuClassesOverridesSchema),
  input: Schema.String,
  selectedLocation: Schema.NullOr(MapMenuLocationSchema),
  suggestions: Schema.Array(MapMenuLocationSchema),
  locating: Schema.optional(Schema.Boolean),
  loadingSuggestions: Schema.optional(Schema.Boolean),
  suggestionsError: Schema.optional(Schema.String),
  error: Schema.optional(Schema.String),
  provenance: Schema.optional(Schema.Literals(["ip", "browser"])),
  overlayColor: Schema.optional(Schema.String),
  className: Schema.optional(Schema.String),
  confirmClassName: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Translations),
}).annotate({ identifier: "MapMenuSharedProps" });
export type MapMenuSharedProps = typeof MapMenuSharedPropsSchema.Type;

/** Snapshot for a scoped browser map mount. The camera itself is not UI state. */
export const MapMenuViewportSchema = Schema.Struct({
  center: Schema.NullOr(MapMenuPointSchema),
  radiusKm: Schema.NullOr(Schema.Finite),
  overlayColor: Schema.String,
}).annotate({ identifier: "MapMenuViewport" });
export type MapMenuViewport = typeof MapMenuViewportSchema.Type;

export const MapMenuBrowserKey = Schema.Redacted(Schema.String, {
  disallowJsonEncode: true,
});
export const MapMenuHtmlPropsSchema = Schema.Struct({
  ...MapMenuSharedPropsSchema.fields,
  apiKey: Schema.optional(MapMenuBrowserKey),
  mode: Schema.optional(Schema.Enum(MapMenuMode)),
  presentation: Schema.optional(Schema.Enum(MapMenuPresentation)),
  open: Schema.optional(Schema.Boolean),
  radiusKm: Schema.optional(Schema.Finite.check(Schema.isGreaterThan(0))),
  radiusOptions: Schema.optional(
    Schema.Array(Schema.Finite.check(Schema.isGreaterThan(0))),
  ),
  canUseCurrentLocation: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "MapMenuHtmlProps" });
export type MapMenuHtmlProps = typeof MapMenuHtmlPropsSchema.Type;

export const MapMenuSelectionSchema = Schema.Struct({
  location: MapMenuLocationSchema,
  radiusKm: Schema.optionalKey(Schema.Finite),
}).annotate({ identifier: "MapMenuSelection" });
export type MapMenuSelection = typeof MapMenuSelectionSchema.Type;
