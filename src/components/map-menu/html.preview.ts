import { Effect, Redacted, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { MapMenu, SaveMapSelection } from "./html";
import {
  defaultPreviewRadius,
  findPreviewPlaces,
  initialPlace,
} from "./index.preview";
import {
  MapMenuBrowserKey,
  MapMenuLocationSchema,
  MapMenuMode,
  MapMenuPresentation,
  MapMenuSelectionSchema,
} from "./schema";

const mode = Schema.Enum(MapMenuMode);
const provenance = Schema.optional(Schema.Literals(["ip", "browser"]));
const Message = UiSchema.TaggedEnum({
  Open: { mode },
  Close: {},
  Cancel: {},
  Confirmed: {},
  Locate: {},
  Input: { input: Schema.String },
  Radius: { radiusKm: Schema.Finite },
  Select: { location: MapMenuLocationSchema },
  KeyEdited: { key: MapMenuBrowserKey },
});
const Picker = MapMenu.pipe(
  Component.provide(SaveMapSelection.layerFromSave(() => Effect.void)),
);
const Demo = Html.component({
  name: "MapMenuDemo",
  props: Schema.Struct({ inline: Schema.Boolean, apiKey: MapMenuBrowserKey }),
  model: Schema.Struct({
    open: Schema.Boolean,
    mode,
    selected: MapMenuLocationSchema,
    input: Schema.String,
    radiusKm: Schema.Finite,
    provenance,
    confirmedProvenance: provenance,
    confirmed: MapMenuSelectionSchema,
  }),
  message: Message,
  restore: false,
}).make({
  init: ({ props }) => ({
    open: false,
    mode: props.inline ? MapMenuMode.Point : MapMenuMode.Radius,
    selected: initialPlace,
    input: initialPlace.label,
    radiusKm: defaultPreviewRadius,
    provenance: props.inline ? undefined : "ip",
    confirmedProvenance: props.inline ? undefined : "ip",
    confirmed: props.inline
      ? { location: initialPlace }
      : { location: initialPlace, radiusKm: defaultPreviewRadius },
  }),
  update: {
    Open: ($, { mode }) =>
      $.evolve({
        mode,
        open: true,
        selected: $.model.confirmed.location,
        input: $.model.confirmed.location.label,
        radiusKm: $.model.confirmed.radiusKm ?? defaultPreviewRadius,
        provenance: $.model.confirmedProvenance,
      }),
    Close: ($) => $.evolve({ open: false }),
    Cancel: ($) =>
      $.evolve({
        selected: $.model.confirmed.location,
        input: $.model.confirmed.location.label,
        provenance: undefined,
      }),
    Locate: ($) =>
      $.evolve({
        selected: initialPlace,
        input: initialPlace.label,
        provenance: "browser",
      }),
    Select: ($, { location }) =>
      $.evolve({ selected: location, provenance: undefined }),
    Input: ($, { input }) => $.evolve({ input }),
    Radius: ($, { radiusKm }) => $.evolve({ radiusKm }),
    Confirmed: ($) =>
      $.evolve({
        confirmed:
          $.model.mode === MapMenuMode.Radius
            ? { location: $.model.selected, radiusKm: $.model.radiusKm }
            : { location: $.model.selected },
        confirmedProvenance: $.model.provenance,
      }),
    KeyEdited: ($) => $.model,
  },
  view: (h, state) => {
    const { inline, apiKey } = h.props;
    const { confirmed, mode } = state;
    const status = h.p
      .attr("role", "status")
      .class("text-sm text-muted-foreground")
      .children(
        confirmed.radiusKm === undefined
          ? m.map_menu_preview_selected_point({
              place: confirmed.location.label,
            })
          : m.map_picker_preview_selected({
              place: confirmed.location.label,
              distance: confirmed.radiusKm,
            }),
      );
    return h.div.class("grid gap-4").children(
      !inline &&
        h.div.class("flex flex-wrap items-center gap-4").children(
          Button(h, {
            props: { type: "button" },
            onPress: Message.Open({ mode: MapMenuMode.Radius }),
          }).children(m.map_picker_preview_open()),
          Button(h, {
            variant: "outline",
            props: { type: "button" },
            onPress: Message.Open({ mode: MapMenuMode.Point }),
          }).children(m.map_menu_preview_point()),
          status,
        ),
      Picker(h, {
        props: {
          presentation: inline
            ? MapMenuPresentation.Inline
            : MapMenuPresentation.Dialog,
          apiKey,
          mode,
          open: state.open,
          input: state.input,
          selectedLocation: state.selected,
          suggestions: findPreviewPlaces(state.input),
          radiusKm: mode === MapMenuMode.Radius ? state.radiusKm : undefined,
          canUseCurrentLocation: true,
          provenance: state.provenance,
          locale: getLocale(),
        },
        onEmit: {
          InputChanged: ({ input }) => Message.Input({ input }),
          LocationSelected: ({ location }) => Message.Select({ location }),
          RadiusChanged: ({ radiusKm }) => Message.Radius({ radiusKm }),
          CurrentLocationRequested: () => Message.Locate(),
          OpenChanged: () => Message.Close(),
          Cancelled: () => Message.Cancel(),
          Confirmed: () => Message.Confirmed(),
        },
      }),
      inline && status,
    );
  },
});

export const Preview = Html.component({
  name: "MapMenuPreview",
  model: MapMenuBrowserKey,
  message: Message,
  restore: false,
}).make({
  init: () =>
    Redacted.make(import.meta.env.VITE_GOOGLE_MAPS_BROWSER_API_KEY ?? ""),
  update: ($, message) =>
    message._tag === "KeyEdited" ? message.key : $.model,
  view: (h, apiKey) =>
    h.div.class("grid gap-6").children(
      h.section
        .attr("data-example", "map-menu")
        .class("grid gap-5 rounded-xl border bg-card p-5 sm:p-6")
        .children(
          h.div
            .class("grid gap-2")
            .children(
              h.h3
                .class("text-lg font-semibold")
                .children(m.map_picker_preview_title()),
              h.p
                .class("max-w-prose text-sm text-muted-foreground")
                .children(m.map_picker_preview_description()),
            ),
          h.label.class("grid max-w-lg gap-2 text-sm font-medium").children(
            m.map_picker_preview_key(),
            h.input
              .attrs({
                type: "password",
                autocomplete: "off",
                placeholder: m.map_picker_preview_key_placeholder(),
              })
              .class("rounded-md border border-input bg-transparent px-3 py-2")
              .value(Redacted.value(apiKey))
              .on("input", ({ value }) =>
                Message.KeyEdited({ key: Redacted.make(value) }),
              ),
          ),
          Demo(h, { key: "dialog", props: { inline: false, apiKey } }),
        ),
      h.section
        .attr("data-example", "map-menu-inline")
        .class("grid gap-5 rounded-xl border bg-card p-5 sm:p-6")
        .children(
          h.div
            .class("grid gap-2")
            .children(
              h.h3
                .class("text-lg font-semibold")
                .children(m.map_menu_preview_inline_title()),
              h.p
                .class("max-w-prose text-sm text-muted-foreground")
                .children(m.map_menu_preview_inline_description()),
            ),
          Demo(h, { key: "inline", props: { inline: true, apiKey } }),
        ),
    ),
});
