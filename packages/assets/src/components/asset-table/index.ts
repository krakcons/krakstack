import { Effect, Redacted, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { WriteClipboard } from "@/components/copy-button/index";
import {
  assetImage,
  assetUrl,
  isAssetHttpUrl,
  isAssetRelativeUrl,
} from "../../services/assets/url";
import {
  AssetActionSchema,
  AssetTablePropsSchema,
  type AssetTableItem,
  type AssetTableSharedProps,
} from "./schema";

const defaultMessages = {
  en: {
    title: "Assets",
    id: "ID",
    name: "Name",
    type: "Type",
    size: "Size",
    created: "Created",
    updated: "Updated",
    download: "Download",
    replace: "Replace",
    delete: "Delete",
    deleteSelected: "Delete selected",
    empty: "No assets found.",
    copyLink: "Copy link",
    linkCopied: "Link copied.",
    copyLinkUnavailable:
      "Couldn’t copy automatically. You can copy the link below.",
    close: "Close",
  },
  fr: {
    title: "Fichiers",
    id: "ID",
    name: "Nom",
    type: "Type",
    size: "Taille",
    created: "Date de création",
    updated: "Dernière modification",
    download: "Télécharger",
    replace: "Remplacer",
    delete: "Supprimer",
    deleteSelected: "Supprimer la sélection",
    empty: "Aucun fichier trouvé.",
    copyLink: "Copier le lien",
    linkCopied: "Lien copié.",
    copyLinkUnavailable:
      "Impossible de copier automatiquement. Vous pouvez copier le lien ci-dessous.",
    close: "Fermer",
  },
};

export const assetTableMessages = (
  locale: string,
  messages?: AssetTableSharedProps["messages"],
) => {
  const language = locale.split("-")[0] ?? locale;
  return {
    ...(language === "fr" ? defaultMessages.fr : defaultMessages.en),
    ...messages?.[language],
    ...messages?.[locale],
  };
};

export const assetTableBuiltinActions = ["download", "copyLink"] as const;

export { assetUrl };

export const assetCopyUrl = (
  url: string,
  origin = globalThis.location?.origin,
) =>
  isAssetHttpUrl(url)
    ? url
    : isAssetRelativeUrl(url) && isAssetHttpUrl(origin)
      ? new URL(url, origin).href
      : undefined;

export const assetNameReference = (asset: AssetTableItem) => ({
  label: asset.name,
  ...assetImage(asset),
});

export const AssetTableEvents = UiSchema.TaggedEnum({
  ActionRequested: { action: AssetActionSchema, assetId: Schema.String },
  DeleteSelected: { assetIds: Schema.Array(Schema.String) },
}).annotate({ identifier: "AssetTableEvents" });

export const AssetTableMessage = UiSchema.TaggedEnum({
  ActionRequested: { action: AssetActionSchema, assetId: Schema.String },
  DeleteSelected: { assetIds: Schema.Array(Schema.String) },
  BuiltinRequested: { action: AssetActionSchema, assetId: Schema.String },
  CopyFinished: { assetId: Schema.String, success: Schema.Boolean },
  Dismiss: {},
}).annotate({ identifier: "AssetTableMessage" });

const downloadAsset = Command.make(
  "asset-table/Download",
  {
    args: {
      url: Schema.Redacted(Schema.String, { disallowJsonEncode: true }),
      name: Schema.String,
    },
  },
  ({ url, name }) =>
    Effect.sync(() => {
      const link = document.createElement("a");
      link.href = Redacted.value(url);
      link.download = name;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.append(link);
      try {
        link.click();
      } finally {
        link.remove();
      }
    }).pipe(Effect.as(Component.noop)),
);

export const assetTableOptions = {
  name: "AssetTable",
  props: AssetTablePropsSchema,
  model: Schema.Struct({
    copyLinkAssetId: Schema.NullOr(Schema.String),
    copying: Schema.NullOr(Schema.String),
    copied: Schema.Boolean,
  }).annotate({ identifier: "AssetTableModel" }),
  message: AssetTableMessage,
  events: AssetTableEvents,
  restore: false,
} as const;

type Model = typeof assetTableOptions.model.Type;
type Message = typeof AssetTableMessage.Type;
type Event = typeof AssetTableEvents.Type;
const update: (
  context: Component.Update<Model, Message, Event, AssetTableSharedProps>,
  message: Message,
) => Model | Component.Step<Model, Message, Event, WriteClipboard> =
  Component.define(assetTableOptions).update({
    ActionRequested: ($, event) => $.emit(event),
    DeleteSelected: ($, event) => $.emit(event),
    Dismiss: ($) => ({ ...$.model, copyLinkAssetId: null }),
    BuiltinRequested: ($, { action, assetId }) => {
      const asset = $.props.assets.find(({ id }) => id === assetId);
      if (!asset) return $.model;
      const url = assetUrl(asset);
      if (!url) return $.model;
      if (action === "download")
        return $.run(
          downloadAsset.make({ url: Redacted.make(url), name: asset.name }),
        );
      if (action !== "copyLink" || $.model.copying !== null) return $.model;
      const copyUrl = assetCopyUrl(url);
      if (!copyUrl) return $.model;
      return $.set({
        ...$.model,
        copying: assetId,
        copied: false,
        copyLinkAssetId: null,
      }).run(
        WriteClipboard.make({ value: Redacted.make(copyUrl) }).pipe(
          Command.map((result) =>
            AssetTableMessage.CopyFinished({
              assetId,
              success: result._tag === "Finished" && result.success,
            }),
          ),
        ),
      );
    },
    CopyFinished: ($, { assetId, success }) =>
      $.model.copying !== assetId
        ? $.model
        : {
            ...$.model,
            copying: null,
            copied: success,
            copyLinkAssetId: success ? null : assetId,
          },
  });

export const assetTableBehaviours = {
  init: (): Model => ({ copyLinkAssetId: null, copying: null, copied: false }),
  update,
};
