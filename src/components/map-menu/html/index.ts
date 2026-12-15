import { Effect, Redacted, Schema, Stream } from "effect";
import { Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { Combobox, Dialog } from "effect/ui/kit";
import { Button } from "@/components/effectcn/button";
import {
  ComboboxClear,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxPopup,
  ComboboxPositioner,
} from "@/components/effectcn/combobox";
import { inputVariants } from "@/components/effectcn/input";
import {
  DialogBackdrop,
  DialogPopup,
  DialogTitle,
  DialogViewport,
} from "@/components/effectcn/dialog";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  LocateFixed as LocateIcon,
  MapPin as Pin,
  Minus as ZoomOut,
  Plus as ZoomIn,
  Search as SearchIcon,
  X,
} from "@/lib/lucide-effect";
import { resolveMapMenuClasses } from "../classes";
import { googleMapsViewport, mapZoomBounds } from "../google-viewport";
import {
  CameraRequest,
  mapMenuBehaviours,
  mapMenuCanConfirm,
  mapMenuMessages,
  mapMenuOptions,
  mapMenuRadiiKm,
  mapMenuSelectionMatches,
  MapMenuMessage as Message,
  type MapViewportHost,
} from "../index";
import {
  MapMenuBrowserKey,
  MapMenuMode,
  MapMenuPresentation,
  MapMenuViewportSchema,
} from "../schema";

export { googleMapsViewport } from "../google-viewport";
export {
  SaveMapSelection,
  mapMenuRadiiKm,
  type MapViewportHost,
  type MapViewport,
} from "../index";
export {
  MapMenuMode,
  MapMenuPresentation,
  type MapMenuHtmlProps as MapMenuProps,
  type MapMenuLocation,
  type MapMenuMessages,
  type MapMenuPoint,
  type MapMenuSelection,
} from "../schema";

const isOptionId = Schema.is(Schema.String);
// Kit handles Enter when an option is highlighted. Suppress implicit form
// submission for the other Enter presses without intercepting the Kit event.
const PreventSearchSubmit = Mount.make(
  "MapMenu/PreventSearchSubmit",
  {},
  (node: HTMLInputElement) => {
    const prevent = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !event.isComposing) event.preventDefault();
    };
    return Effect.acquireRelease(
      Effect.sync(() => node.addEventListener("keydown", prevent)),
      () => Effect.sync(() => node.removeEventListener("keydown", prevent)),
    ).pipe(Effect.andThen(Effect.never));
  },
);
const canvasCopy = {
  en: {
    map: "Google map",
    loading: "Loading map...",
    unavailable: "Map unavailable",
    key: "Provide a Google Maps API key to display the map.",
    failed: "Google Maps could not be loaded. Try again later.",
    fit: "Show selected area",
    in: "Zoom in",
    out: "Zoom out",
  },
  fr: {
    map: "Carte Google",
    loading: "Chargement de la carte...",
    unavailable: "Carte indisponible",
    key: "Fournissez une clé d’API Google Maps pour afficher la carte.",
    failed: "Impossible de charger Google Maps. Réessayez plus tard.",
    fit: "Afficher la zone sélectionnée",
    in: "Zoom avant",
    out: "Zoom arrière",
  },
};

/** Uses the browser SDK by default; a host can supply a scoped viewport adapter. */
export const makeMapMenu = (viewportHost?: MapViewportHost) => {
  const Canvas = Mount.makeStream(
    "MapMenu/Canvas",
    {
      args: {
        apiKey: Schema.optional(MapMenuBrowserKey),
        viewport: MapMenuViewportSchema,
        camera: Schema.NullOr(CameraRequest),
      },
    },
    (node: HTMLDivElement, _, changes) =>
      changes.pipe(
        Stream.changesWith(
          (a, b) =>
            viewportHost !== undefined ||
            a.apiKey === b.apiKey ||
            (a.apiKey !== undefined &&
              b.apiKey !== undefined &&
              Redacted.value(a.apiKey).trim() ===
                Redacted.value(b.apiKey).trim()),
        ),
        Stream.switchMap(({ apiKey, camera }) => {
          let revision = camera?.revision;
          const host =
            viewportHost ??
            googleMapsViewport(apiKey ? Redacted.value(apiKey) : "");
          return Stream.succeed(Message.MapStatus({ status: "loading" })).pipe(
            Stream.concat(
              Stream.scoped(
                Stream.unwrap(
                  host.mount(node).pipe(
                    Effect.map((map) => {
                      const input = changes.pipe(
                        Stream.runForEach(({ viewport, camera }) =>
                          Effect.gen(function* () {
                            yield* map.update(viewport);
                            if (!camera || camera.revision === revision) return;
                            revision = camera.revision;
                            yield* camera.action === "fit"
                              ? map.fitSelection
                              : map.zoom(camera.action);
                          }),
                        ),
                      );
                      return map.status.pipe(
                        Stream.map((status) =>
                          Message.MapStatus({
                            status:
                              status === "ready" || status === "loading"
                                ? status
                                : status.reason,
                          }),
                        ),
                        Stream.merge(
                          map.zoomChanges?.pipe(
                            Stream.map((zoom) => Message.ZoomChanged({ zoom })),
                          ) ?? Stream.empty,
                        ),
                        Stream.merge(Stream.never),
                        Stream.mergeEffect(input),
                      );
                    }),
                  ),
                ),
              ),
            ),
            Stream.catch((error) =>
              Stream.succeed(Message.MapStatus({ status: error.reason })),
            ),
          );
        }),
      ),
  );
  const ResponsiveViewport = Mount.make(
    "MapMenu/VisualViewport",
    {},
    (node: HTMLDivElement) =>
      Effect.suspend(() => {
        const viewport = node.ownerDocument.defaultView?.visualViewport;
        if (!viewport) return Effect.never;
        const sync = () => {
          node.style.setProperty(
            "--map-viewport-height",
            `${viewport.height}px`,
          );
          node.style.setProperty(
            "--map-viewport-top",
            `${viewport.offsetTop}px`,
          );
        };
        return Effect.acquireRelease(
          Effect.sync(() => {
            sync();
            viewport.addEventListener("resize", sync);
            viewport.addEventListener("scroll", sync);
          }),
          () =>
            Effect.sync(() => {
              viewport.removeEventListener("resize", sync);
              viewport.removeEventListener("scroll", sync);
            }),
        ).pipe(Effect.andThen(Effect.never));
      }),
  );
  return Html.component({
    ...mapMenuOptions,
    reads: { locale: krakstackLocaleRead },
  }).make({
    ...mapMenuBehaviours,
    view: (h, model) => {
      const mapMenuClasses = resolveMapMenuClasses(h.props.classes);
      const props = h.props;
      const locale = props.locale ?? h.reads.locale?.locale ?? "en";
      const labels = mapMenuMessages(locale, props.messages);
      const mapLabels =
        locale.split("-")[0] === "fr" ? canvasCopy.fr : canvasCopy.en;
      const isInline = props.presentation === MapMenuPresentation.Inline;
      const radiusEnabled = props.mode !== MapMenuMode.Point;
      const pending = model.save === "pending";
      const radius =
        radiusEnabled && props.selectedLocation
          ? (props.radiusKm ?? null)
          : null;
      const color = props.overlayColor ?? "#f56476";
      const options = props.suggestions.slice(0, 3);
      const id = h.id("location");
      const notice =
        props.provenance === "ip"
          ? labels.ipNotice
          : props.provenance === "browser"
            ? labels.browserNotice
            : mapMenuSelectionMatches(props)
              ? undefined
              : labels.searchHint;
      const cameraButton = (
        action: "in" | "out" | "fit",
        Icon: typeof LocateIcon,
        disabled = false,
      ) =>
        Button(h, {
          variant: "ghost",
          class: "size-11 rounded-none",
          props: { type: "button", disabled },
          onPress: Message.CameraRequested({ action }),
        })
          .attrs({
            "data-slot": "map-menu-control",
            "aria-label": mapLabels[action],
            title: mapLabels[action],
          })
          .children(Icon(h, { size: 16 }));
      const content = (focus: boolean, showCanvas: boolean) =>
        h.div
          .class("flex min-h-0 flex-1 flex-col gap-4 overflow-auto")
          .children(
            h.fieldset
              .attr("data-slot", "map-menu-toolbar")
              .class("grid min-w-0 shrink-0 gap-3")
              .children(
                h.div.class("flex min-w-0 flex-wrap items-end gap-3").children(
                  h.div.class("grid min-w-0 flex-1 basis-64 gap-2").children(
                    h.label
                      .attr("for", id)
                      .class("text-sm font-medium")
                      .children(labels.location),
                    Combobox(h, {
                      props: {
                        id,
                        open: model.suggestionsOpen && !pending,
                        inputValue: props.input,
                        value: props.selectedLocation?.id ?? null,
                        filter: "none",
                        disabled: pending,
                        openOnInputClick: Boolean(
                          props.input.trim() && !mapMenuSelectionMatches(props),
                        ),
                        items: options.map((location) => ({
                          value: location.id,
                          label: location.label,
                        })),
                        sideOffset: 4,
                      },
                      onEmit: {
                        RequestedOpen: ({ reason }) =>
                          reason !== "input-change"
                            ? Message.SuggestionsOpened()
                            : undefined,
                        RequestedClose: () => Message.SuggestionsClosed(),
                        RequestedInputValue: ({ inputValue, reason }) =>
                          reason === "input-change" || reason === "clear-press"
                            ? Message.Edited({ input: inputValue })
                            : undefined,
                        Picked: ({ value }) =>
                          isOptionId(value)
                            ? Message.Picked({ id: value })
                            : undefined,
                        Highlighted: () => undefined,
                        Settled: () => undefined,
                      },
                      view: (box) =>
                        h.div(
                          box
                            .inputGroup(
                              // effectcn ComboboxInputGroup, full width for the map's toolbar.
                              h.div.class(
                                "flex min-h-8.5 w-full items-center rounded-md border border-input bg-background pe-1 shadow-sm transition-[border-color,box-shadow] duration-150 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/15 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
                              ),
                            )
                            .children(
                              SearchIcon(h, {
                                size: 16,
                                className:
                                  "ms-3 shrink-0 text-muted-foreground",
                              }),
                              box.input(
                                h.input
                                  .onMount(PreventSearchSubmit({}))
                                  .attrs({
                                    placeholder: labels.placeholder,
                                    autocomplete: "off",
                                    autofocus: focus ? "" : undefined,
                                  })
                                  .class(
                                    "h-8 min-w-0 flex-1 bg-transparent px-3 text-[13px] text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
                                  ),
                              ),
                              ComboboxClear(h, box)
                                ?.attr("aria-label", labels.clear)
                                ?.children(X(h, { size: 16 })),
                            ),
                          ComboboxPositioner(h, box).children(
                            ComboboxPopup(h, box).children(
                              box
                                .list(
                                  h.div
                                    .class(
                                      "min-h-0 flex-1 scroll-py-1 overflow-y-auto p-1 outline-none data-[empty]:p-0",
                                    )
                                    .attrs({
                                      "aria-label": labels.suggestions,
                                      "aria-busy": props.loadingSuggestions
                                        ? "true"
                                        : undefined,
                                    }),
                                )
                                .children(
                                  box.items.map(({ value, label }) => {
                                    const place = options.find(
                                      ({ id }) => id === value,
                                    );
                                    return ComboboxItem(h, box, {
                                      class: "justify-start text-start",
                                      value,
                                    })
                                      .attr("aria-label", label)
                                      .children(
                                        Pin(h, {
                                          size: 16,
                                          color,
                                          className: "shrink-0",
                                        }),
                                        h.span
                                          .class("min-w-0")
                                          .children(
                                            h.span
                                              .class(mapMenuClasses.resultTitle)
                                              .children(place?.title ?? label),
                                            place?.details &&
                                              h.span
                                                .class(
                                                  mapMenuClasses.resultDescription,
                                                )
                                                .children(place.details),
                                          ),
                                      );
                                  }),
                                ),
                              props.loadingSuggestions
                                ? h.p
                                    .attr("role", "status")
                                    .class(mapMenuClasses.status)
                                    .children(labels.loading)
                                : props.suggestionsError
                                  ? h.p
                                      .attr("role", "alert")
                                      .class(mapMenuClasses.error)
                                      .children(props.suggestionsError)
                                  : ComboboxEmpty(h, box).children(
                                      labels.noResults,
                                    ),
                            ),
                          ),
                        ),
                    }),
                  ),
                  props.showCurrentLocation !== false &&
                    props.canUseCurrentLocation &&
                    Button(h, {
                      variant: "outline",
                      props: {
                        type: "button",
                        disabled: pending || props.locating,
                      },
                      onPress: Message.Locate(),
                    })
                      .attr("data-slot", "map-menu-current")
                      .children(
                        LocateIcon(h, { size: 16 }),
                        labels.currentLocation,
                      ),
                ),
                (props.showMap !== false || props.provenance) &&
                  notice &&
                  h.p
                    .attrs({
                      role: "status",
                      "data-slot": "map-menu-provenance",
                    })
                    .class(
                      "flex items-start gap-2 text-xs text-muted-foreground",
                    )
                    .children(Pin(h, { size: 16 }), notice),
                radiusEnabled &&
                  h.label
                    .class("flex items-center gap-3 text-sm font-medium")
                    .children(
                      labels.searchWithin,
                      h.select
                        .class(
                          inputVariants({
                            class: "w-auto disabled:opacity-50",
                          }),
                        )
                        .disabled(pending)
                        .value(String(props.radiusKm ?? ""))
                        .on("change", ({ value }) =>
                          Message.RadiusPicked({ radiusKm: Number(value) }),
                        )
                        .children(
                          (props.radiusOptions ?? mapMenuRadiiKm).map(
                            (option) =>
                              h.option
                                .key(String(option))
                                .attr("value", String(option))
                                .children(`${option} Km`),
                          ),
                        ),
                    ),
              ),
            props.showMap !== false &&
              showCanvas &&
              h.div
                .attr("data-slot", "map-menu-map")
                .class(
                  isInline
                    ? "relative h-80 shrink-0 sm:h-96"
                    : "relative min-h-56 flex-1 basis-56",
                )
                .children(
                  h.div
                    .attr("data-slot", "map-menu-renderer")
                    .class(
                      "relative isolate h-full min-w-0 overflow-hidden rounded-md border bg-muted",
                    )
                    .children(
                      h.div
                        .attrs({
                          "data-slot": "map-menu-canvas",
                          role: "region",
                          "aria-label": mapLabels.map,
                        })
                        .class("h-full w-full")
                        .onMount(
                          Canvas({
                            apiKey: props.apiKey,
                            viewport: {
                              center: props.selectedLocation?.center ?? null,
                              radiusKm: radius,
                              overlayColor: color,
                            },
                            camera: model.camera,
                          }),
                        ),
                      model.mapStatus === "ready" &&
                        h.div
                          .attr("data-slot", "map-menu-controls")
                          .class(
                            "absolute top-3 right-3 z-10 grid divide-y overflow-hidden rounded-md border bg-card shadow-md",
                          )
                          .children(
                            radius !== null && cameraButton("fit", LocateIcon),
                            cameraButton(
                              "in",
                              ZoomIn,
                              model.zoom !== null &&
                                model.zoom >= mapZoomBounds.max,
                            ),
                            cameraButton(
                              "out",
                              ZoomOut,
                              model.zoom !== null &&
                                model.zoom <= mapZoomBounds.min,
                            ),
                          ),
                      model.mapStatus === "loading" &&
                        h.div
                          .attr("role", "status")
                          .class(
                            "absolute inset-0 grid place-items-center bg-background/75 text-sm text-muted-foreground",
                          )
                          .children(mapLabels.loading),
                      (model.mapStatus === "configuration" ||
                        model.mapStatus === "load") &&
                        h.div
                          .attr("role", "alert")
                          .class(
                            "absolute inset-0 grid place-content-center gap-2 bg-background/85 p-6 text-center",
                          )
                          .children(
                            h.strong.children(mapLabels.unavailable),
                            h.p
                              .class("text-xs text-muted-foreground")
                              .children(
                                model.mapStatus === "configuration"
                                  ? mapLabels.key
                                  : mapLabels.failed,
                              ),
                          ),
                      radius !== null &&
                        h.p
                          .class(
                            "pointer-events-none absolute bottom-7 left-3 rounded bg-card px-2.5 py-1.5 text-xs text-muted-foreground shadow-sm",
                          )
                          .children(labels.radiusHint),
                    ),
                ),
            h.div
              .class("flex shrink-0 flex-wrap items-center justify-end gap-2")
              .children(
                (props.error || model.save === "failed") &&
                  h.p
                    .attr("role", "alert")
                    .class("me-auto text-sm text-destructive")
                    .children(props.error ?? labels.confirmError),
                props.confirmation !== "selection" &&
                  Button(h, {
                    variant: "outline",
                    class: "min-h-11",
                    props: { type: "button", disabled: pending },
                    onPress: Message.Cancel(),
                  }).children(labels.cancel),
                props.confirmation !== "selection" &&
                  Button(h, {
                    class: `min-h-11 ${props.confirmClassName ?? ""}`,
                    loading: pending,
                    props: {
                      type: "button",
                      disabled: pending || !mapMenuCanConfirm(props),
                    },
                    onPress: Message.Confirm(),
                  })
                    .attr("data-slot", "map-menu-confirm")
                    .children(labels.confirm),
              ),
          );
      if (isInline)
        return h.section
          .attrs({
            role: "group",
            "aria-label": labels.title,
            "data-slot": "map-menu",
            "data-presentation": "inline",
          })
          .class(`min-w-0 ${props.className ?? ""}`)
          .children(content(false, true));
      return Dialog(h, {
        props: { open: props.open === true, disablePointerDismissal: pending },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () =>
            model.suggestionsOpen
              ? Message.SuggestionsClosed()
              : Message.Cancel(),
          Settled: () => undefined,
        },
        view: (dialog) =>
          h.div(
            dialog.portal(h.div)?.children(
              DialogBackdrop(h, dialog),
              DialogViewport(h, dialog, {
                class:
                  "top-[var(--map-viewport-top,0px)] bottom-auto h-[var(--map-viewport-height,100dvh)] p-0 sm:p-6",
              })
                .onMount(ResponsiveViewport({}))
                .children(
                  DialogPopup(h, dialog, {
                    class: `h-full max-w-none rounded-none bg-muted sm:h-[min(46.75rem,100%)] sm:max-w-[840px] sm:rounded-lg ${props.className ?? ""}`,
                  })
                    .attrs({
                      "data-slot": "map-menu",
                      "data-presentation": "dialog",
                    })
                    .children(
                      h.div
                        .class(
                          "flex shrink-0 items-center justify-between gap-3",
                        )
                        .children(
                          DialogTitle(h, dialog).children(labels.title),
                          Button(h, {
                            variant: "ghost",
                            class: "size-11",
                            props: { type: "button", disabled: pending },
                            onPress: Message.Cancel(),
                          })
                            .attr("aria-label", labels.close)
                            .children(X(h, { size: 16 })),
                        ),
                      content(true, props.open === true),
                    ),
                ),
            ),
          ),
      });
    },
  });
};

export const MapMenu = makeMapMenu();
