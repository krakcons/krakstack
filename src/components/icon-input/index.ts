import { Effect, Schema, Stream } from "effect";
import {
  FetchHttpClient,
  HttpClient,
  HttpClientRequest,
  HttpClientResponse,
} from "effect/http";
import { Component, Subscription, UiSchema } from "effect/ui";
import {
  virtualizedComboboxMessages,
  type VirtualizedComboboxMessages,
} from "../virtualized-combobox/index";
import {
  IconifySearchResponse,
  IconInputPropsSchema,
  type IconInputSharedProps,
} from "./schema";

export const defaultMessages = {
  en: {
    ...virtualizedComboboxMessages("en"),
    browse: "Browse Iconify",
    empty: "No icons found.",
    searchPlaceholder: "Search icons",
    searchPrompt: "Start typing to search icons.",
    select: "Select icon",
  },
  fr: {
    ...virtualizedComboboxMessages("fr"),
    browse: "Parcourir Iconify",
    empty: "Aucune icône trouvée.",
    searchPlaceholder: "Rechercher des icônes",
    searchPrompt: "Commencez à taper pour rechercher des icônes.",
    select: "Sélectionner une icône",
  },
} as const;

export type IconInputMessages = Omit<
  Record<keyof (typeof defaultMessages)["en"], string>,
  "selected"
> &
  Pick<VirtualizedComboboxMessages, "selected">;
export type IconInputMessageTranslations = Partial<
  Record<string, Partial<IconInputMessages>>
>;

export const iconInputLabels = (
  locale: string,
  messages?: IconInputMessageTranslations,
) => ({
  ...(locale.startsWith("fr") ? defaultMessages.fr : defaultMessages.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const iconifyCollectionUrl = (collection: string) =>
  `https://icon-sets.iconify.design/${encodeURIComponent(collection)}/`;

export const searchIcons = (collection: string, query: string) =>
  Effect.gen(function* () {
    if (!query.trim()) return [];
    const client = yield* HttpClient.HttpClient;
    const request = HttpClientRequest.get(
      "https://api.iconify.design/search",
    ).pipe(HttpClientRequest.setUrlParams({ prefix: collection, query }));
    const response = yield* client.execute(request);
    const { icons } = yield* HttpClientResponse.schemaBodyJson(
      IconifySearchResponse,
    )(response);
    return icons
      .filter((icon) => icon.startsWith(`${collection}:`))
      .map((icon) => icon.slice(collection.length + 1));
  }).pipe(
    // Iconify does not accept tracing headers on cross-origin browser requests.
    Effect.provideService(HttpClient.TracerPropagationEnabled, false),
    Effect.provide(FetchHttpClient.layer),
  );
const emptyResults: readonly string[] = [];
export const IconInputMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Searched: { query: Schema.String },
  Picked: { value: Schema.String },
  Highlighted: { value: Schema.String },
  Results: {
    collection: Schema.String,
    query: Schema.String,
    icons: Schema.Array(Schema.String),
  },
}).annotate({ identifier: "IconInputMessage" });
export const iconInputOptions = {
  name: "IconInput",
  props: IconInputPropsSchema,
  model: Schema.Struct({
    open: Schema.Boolean,
    query: Schema.String,
    highlight: Schema.NullOr(
      Schema.Struct({ value: Schema.String, revision: Schema.Int }),
    ),
    results: Schema.NullOr(
      Schema.Struct({
        collection: Schema.String,
        query: Schema.String,
        icons: Schema.Array(Schema.String),
      }),
    ),
  }).annotate({ identifier: "IconInputModel" }),
  message: IconInputMessage,
  restore: false,
} as const;
type Model = typeof iconInputOptions.model.Type;
const init = (): Model => ({
  open: false,
  query: "",
  highlight: null,
  results: null,
});
export const nextIconInput = (
  model: Model,
  message: typeof IconInputMessage.Type,
): Model => {
  switch (message._tag) {
    case "OpenChanged":
      return message.open ? { ...init(), open: true } : init();
    case "Searched":
      return message.query === model.query
        ? model
        : { ...model, query: message.query, highlight: null, results: null };
    case "Highlighted":
      return {
        ...model,
        highlight: {
          value: message.value,
          revision: (model.highlight?.revision ?? 0) + 1,
        },
      };
    case "Picked":
      return init();
    case "Results":
      return model.query === message.query
        ? { ...model, results: message }
        : model;
  }
};
const update: (
  context: Component.Update<
    typeof iconInputOptions.model.Type,
    typeof IconInputMessage.Type,
    never,
    typeof iconInputOptions.props.Type
  >,
  message: typeof IconInputMessage.Type,
) => typeof iconInputOptions.model.Type = Component.define(
  iconInputOptions,
).update({
  OpenChanged: ($, msg) => nextIconInput($.model, msg),
  Searched: ($, msg) => nextIconInput($.model, msg),
  Picked: ($, msg) => nextIconInput($.model, msg),
  Highlighted: ($, msg) => nextIconInput($.model, msg),
  Results: ($, msg) => nextIconInput($.model, msg),
});

export const iconInputBehaviours = {
  init,
  update,
  subscriptions: ({
    model,
    props,
  }: {
    model: Model;
    props: IconInputSharedProps;
  }) =>
    !model.open || !model.query.trim()
      ? []
      : [
          Subscription.make(
            "iconify-search",
            [props.collection ?? "lucide", model.query] as const,
            ([collection, query]) =>
              Stream.fromEffect(
                searchIcons(collection, query).pipe(
                  Effect.delay("120 millis"),
                  Effect.orElseSucceed(() => emptyResults),
                  Effect.map((icons) =>
                    IconInputMessage.Results({ collection, query, icons }),
                  ),
                ),
              ),
          ),
        ],
};
