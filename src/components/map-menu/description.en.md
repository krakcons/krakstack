---
slug: map-menu
path: /docs/map-menu
title: Map Menu
description: Pick a location or search radius in a Google Maps dialog or inline.
order: 4
locale: en
section: components
type: reference
---

# Map Menu

`MapMenu` is a controlled Google Maps picker. Use a referrer-restricted browser key with Maps JavaScript API enabled. The app owns suggestion lookup, browser geolocation, drafts, and persistence. The demo uses example suggestions and accepts a browser key to show the actual map.

## Presentation and selection

Use `MapMenuPresentation.Inline` to render search and map without a dialog. Provide `onCancel` to restore the confirmed draft. Successful confirmation leaves the picker visible. The default dialog presentation instead uses `open` and `onOpenChange`; successful confirmation asks the host to close it.

`MapMenuMode.Point` confirms `{ location }`. The default radius mode also needs `radiusKm` and `onRadiusChange`, and confirms `{ location, radiusKm }`. Supply optional `radiusOptions` to customize the presets.

## Search and saving

Suggestions require `id`, `label`, and `center: { lat, lng }`. Use `title` for a street address and `details` for the region or country. Sync `input` to the selected label on selection. Return the save promise from `onConfirm`; rejecting it keeps the draft visible for a retry. An optional `onUseCurrentLocation` delegates location acquisition to the app.

English and French labels follow `KrakstackProvider`. Override them with `locale` and locale-keyed `messages`.

## Effect UI HTML

Import `MapMenu` from `@krak-stack/registry/map-menu/html`. Pass `Redacted.make(browserKey)` as `apiKey` and provide `SaveMapSelection.layerFromSave` with your save effect. Handle `InputChanged`, `LocationSelected`, and `RadiusChanged` in the host to update the draft. Handle `Cancelled` to restore an inline draft or `OpenChanged` to close a dialog. The map’s listeners and overlays are released when the picker closes or unmounts; the browser keeps the shared SDK.

Set `showMap={false}` to skip the map and browser key. Set `confirmation="selection"` to use the selection event directly without Apply/Cancel. These options work independently in inline and dialog presentations. Set `showCurrentLocation={false}` to hide browser location. The picker never performs IP lookup.

React also accepts predictions with an `id` and `label` before coordinates are known. Resolve the selected ID in `onSelectLocation`, then update `selectedLocation` with its coordinates. Use `suggestionAttribution` for the provider credit.
