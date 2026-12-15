import { Redacted, type Effect } from "effect";
import { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  MapMenu,
  MapMenuMode,
  MapMenuPresentation,
  SaveMapSelection,
  type MapMenuLocation,
  type MapMenuSelection,
} from "@krak-stack/registry/map-menu/html";

type Message =
  | { readonly _tag: "Search"; readonly input: string }
  | { readonly _tag: "SelectDraft"; readonly location: MapMenuLocation }
  | { readonly _tag: "RestoreDraft" };

export const makeLocationPicker = <Failure>(
  browserKey: string,
  save: (selection: MapMenuSelection) => Effect.Effect<void, Failure>,
) => {
  const Picker = MapMenu.pipe(
    Component.provide(SaveMapSelection.layerFromSave(save)),
  );
  return (
    h: Html.H<Message>,
    input: string,
    selectedLocation: MapMenuLocation | null,
    suggestions: readonly MapMenuLocation[],
  ) =>
    Picker(h, {
      props: {
        apiKey: Redacted.make(browserKey),
        presentation: MapMenuPresentation.Inline,
        mode: MapMenuMode.Point,
        input,
        selectedLocation,
        suggestions,
      },
      onEmit: {
        InputChanged: ({ input }: { input: string }): Message => ({
          _tag: "Search",
          input,
        }),
        LocationSelected: ({
          location,
        }: {
          location: MapMenuLocation;
        }): Message => ({ _tag: "SelectDraft", location }),
        Cancelled: (): Message => ({ _tag: "RestoreDraft" }),
        RadiusChanged: () => undefined,
        CurrentLocationRequested: () => undefined,
        OpenChanged: () => undefined,
        Confirmed: () => undefined,
      },
    });
};
