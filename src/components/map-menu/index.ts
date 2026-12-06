import { Effect, Redacted, Schema, type Scope, type Stream } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import {
  MapMenuHtmlPropsSchema,
  MapMenuLocationSchema,
  MapMenuMode,
  MapMenuPresentation,
  MapMenuSelectionSchema,
  type MapMenuViewport,
} from "./schema";

import { mapMenuSelectionMatches, mapMenuRadiiKm } from "./shared";
export * from "./shared";
/** The HTML renderer acquires this resource against its mounted element. */
export interface MapViewportHost {
  readonly mount: (
    container: HTMLElement,
  ) => Effect.Effect<MapViewport, MapViewportFailure, Scope.Scope>;
}
export interface MapViewport {
  /** Provider loading/errors are reported independently of host address lookup. */
  readonly status: Stream.Stream<"loading" | "ready" | MapViewportFailure>;
  /** Update the pin/circle and fit only when geometry changes. */
  readonly update: (viewport: MapMenuViewport) => Effect.Effect<void>;
  readonly zoom: (direction: "in" | "out") => Effect.Effect<void>;
  readonly fitSelection: Effect.Effect<void>;
  readonly zoomChanges?: Stream.Stream<number>;
}
export type MapViewportFailure = {
  readonly _tag: "MapViewportFailure";
  readonly reason: "load" | "configuration";
};

export const MapMenuEvent = UiSchema.TaggedEnum({
  InputChanged: { input: Schema.String },
  LocationSelected: { location: MapMenuLocationSchema },
  RadiusChanged: { radiusKm: Schema.Finite },
  CurrentLocationRequested: {},
  OpenChanged: { open: Schema.Boolean },
  Cancelled: {},
  Confirmed: {},
});
export const CameraAction = Schema.Literals(["in", "out", "fit"]);
export const MapMenuMessage = UiSchema.TaggedEnum({
  Edited: { input: Schema.String },
  SuggestionsOpened: {},
  SuggestionsClosed: {},
  Picked: { id: Schema.String },
  RadiusPicked: { radiusKm: Schema.Finite },
  Locate: {},
  Cancel: {},
  Confirm: {},
  Finished: { success: Schema.Boolean },
  CameraRequested: { action: CameraAction },
  MapStatus: {
    status: Schema.Literals(["loading", "ready", "configuration", "load"]),
  },
  ZoomChanged: { zoom: Schema.Finite },
});
const Selection = Schema.Redacted(MapMenuSelectionSchema, {
  disallowJsonEncode: true,
});
export class SaveMapSelection extends Command.Service<SaveMapSelection>()(
  "map-menu/SaveSelection",
  { args: { selection: Selection }, success: MapMenuMessage },
) {
  static layerFromSave = <Failure>(
    save: (
      selection: typeof MapMenuSelectionSchema.Type,
    ) => Effect.Effect<void, Failure>,
  ) =>
    SaveMapSelection.toLayer(({ selection }) =>
      Effect.suspend(() => save(Redacted.value(selection))).pipe(
        Effect.match({
          onSuccess: () => MapMenuMessage.Finished({ success: true }),
          onFailure: () => MapMenuMessage.Finished({ success: false }),
        }),
      ),
    );
}

const CameraRequest = Schema.Struct({
  action: CameraAction,
  revision: Schema.Int,
});
export const mapMenuOptions = {
  name: "MapMenu",
  props: MapMenuHtmlPropsSchema,
  model: Schema.Struct({
    suggestionsOpen: Schema.Boolean,
    save: Schema.Literals(["idle", "pending", "failed"]),
    mapStatus: Schema.Literals(["loading", "ready", "configuration", "load"]),
    zoom: Schema.NullOr(Schema.Finite),
    camera: Schema.NullOr(CameraRequest),
  }),
  message: MapMenuMessage,
  events: MapMenuEvent,
  restore: false,
} as const;
type Model = typeof mapMenuOptions.model.Type;
type Props = typeof MapMenuHtmlPropsSchema.Type;
type Msg = typeof MapMenuMessage.Type;
type Event = typeof MapMenuEvent.Type;
const inline = (props: Props) =>
  props.presentation === MapMenuPresentation.Inline;
const visible = (props: Props) => inline(props) || props.open === true;

export const mapMenuCanConfirm = (props: Props) =>
  visible(props) &&
  props.confirmation !== "selection" &&
  !props.locating &&
  mapMenuSelectionMatches(props) &&
  (props.mode === MapMenuMode.Point || props.radiusKm !== undefined);

const update: (
  context: Component.Update<Model, Msg, Event, Props>,
  message: Msg,
) => Model | Component.Step<Model, Msg, Event, SaveMapSelection> =
  Component.define(mapMenuOptions).update({
    Edited: ($, { input }) =>
      $.model.save === "pending"
        ? $.model
        : $.evolve({
            suggestionsOpen: Boolean(input.trim()),
            save: "idle",
          }).emit(MapMenuEvent.InputChanged({ input })),
    SuggestionsOpened: ($) =>
      $.model.save === "pending"
        ? $.model
        : $.evolve({ suggestionsOpen: true }),
    SuggestionsClosed: ($) => $.evolve({ suggestionsOpen: false }),
    Picked: ($, { id }) => {
      if ($.model.save === "pending") return $.model;
      const location = $.props.suggestions
        .slice(0, 3)
        .find((item) => item.id === id);
      return location
        ? $.evolve({ suggestionsOpen: false, save: "idle" })
            .emit(MapMenuEvent.InputChanged({ input: location.label }))
            .emit(MapMenuEvent.LocationSelected({ location }))
        : $.model;
    },
    RadiusPicked: ($, { radiusKm }) =>
      $.model.save === "pending" ||
      $.props.mode === MapMenuMode.Point ||
      !($.props.radiusOptions ?? mapMenuRadiiKm).includes(radiusKm)
        ? $.model
        : $.emit(MapMenuEvent.RadiusChanged({ radiusKm })),
    Locate: ($) =>
      $.model.save !== "pending" &&
      $.props.showCurrentLocation !== false &&
      $.props.canUseCurrentLocation &&
      !$.props.locating
        ? $.evolve({ suggestionsOpen: false }).emit(
            MapMenuEvent.CurrentLocationRequested(),
          )
        : $.model,
    Cancel: ($) =>
      $.model.save === "pending"
        ? $.model
        : $.evolve({ save: "idle", suggestionsOpen: false }).emit(
            inline($.props)
              ? MapMenuEvent.Cancelled()
              : MapMenuEvent.OpenChanged({ open: false }),
          ),
    Confirm: ($) => {
      const { selectedLocation, mode, radiusKm } = $.props;
      if (
        $.model.save === "pending" ||
        !selectedLocation ||
        !mapMenuCanConfirm($.props)
      )
        return $.model;
      const selection =
        mode === MapMenuMode.Point || radiusKm === undefined
          ? { location: selectedLocation }
          : { location: selectedLocation, radiusKm };
      return $.evolve({ save: "pending", suggestionsOpen: false }).run(
        SaveMapSelection.make({ selection: Redacted.make(selection) }),
      );
    },
    Finished: ($, { success }) => {
      if ($.model.save !== "pending") return $.model;
      if (!success) return $.evolve({ save: "failed" });
      const next = $.evolve({ save: "idle" }).emit(MapMenuEvent.Confirmed());
      return inline($.props)
        ? next
        : next.emit(MapMenuEvent.OpenChanged({ open: false }));
    },
    CameraRequested: ($, { action }) =>
      $.model.mapStatus === "ready"
        ? $.evolve({
            camera: { action, revision: ($.model.camera?.revision ?? 0) + 1 },
          })
        : $.model,
    MapStatus: ($, { status }) =>
      $.evolve({
        mapStatus: status,
        zoom: status === "ready" ? $.model.zoom : null,
      }),
    ZoomChanged: ($, { zoom }) => $.evolve({ zoom }),
  });
export const mapMenuBehaviours = {
  init: (): Model => ({
    suggestionsOpen: false,
    save: "idle",
    mapStatus: "loading",
    zoom: null,
    camera: null,
  }),
  update,
};
export { CameraRequest };
