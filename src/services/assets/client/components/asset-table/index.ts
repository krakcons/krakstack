import { Effect, Layer, Redacted, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { WriteClipboard } from "@/components/copy-button/index";
import {
  assetImage,
  assetUrl,
  isAssetHttpUrl,
  isAssetRelativeUrl,
} from "../../url";
import {
  AssetActionSchema,
  AssetTablePropsSchema,
  type AssetTableItem,
  type AssetTableSharedProps,
} from "./schema";
import { AssetLibraryActions, assetLibraryQuery } from "../../library";
import { AssetNameSchema } from "../../../schema";

const Manage = UiSchema.TaggedEnum({
  Replace: { id: Schema.NullOr(Schema.String) },
  Edit: { id: Schema.String, name: Schema.String },
  ChangeName: { name: Schema.String },
  CloseEdit: {},
  SaveName: {},
  NameSaved: { failed: Schema.Boolean },
  Delete: { ids: Schema.Array(Schema.String) },
  Deleted: { failed: Schema.Boolean },
  ActionRequested: { action: AssetActionSchema, assetId: Schema.String },
  DeleteSelected: { assetIds: Schema.Array(Schema.String) },
});

export class RenameAssetRow extends Command.Service<RenameAssetRow>()(
  "asset-table/RenameAsset",
  {
    args: { id: Schema.String, name: Schema.String },
    success: Manage,
  },
) {
  static readonly layer = this.toLayer(
    Effect.map(
      AssetLibraryActions,
      (transport) =>
        ({ id, name }) =>
          transport.rename(id, name).pipe(
            Effect.match({
              onSuccess: () => Manage.NameSaved({ failed: false }),
              onFailure: () => Manage.NameSaved({ failed: true }),
            }),
          ),
    ),
  );
}

export class RemoveAssetRows extends Command.Service<RemoveAssetRows>()(
  "asset-table/DeleteAssets",
  {
    args: { ids: Schema.Array(Schema.String) },
    success: Manage,
  },
) {
  static readonly layer = this.toLayer(
    Effect.map(
      AssetLibraryActions,
      (transport) =>
        ({ ids }) =>
          transport.remove(ids).pipe(
            Effect.match({
              onSuccess: (result) =>
                Manage.Deleted({ failed: result.failures.length > 0 }),
              onFailure: () => Manage.Deleted({ failed: true }),
            }),
          ),
    ),
  );
}
export const assetTableManagementLayer = Layer.merge(
  RemoveAssetRows.layer,
  RenameAssetRow.layer,
);
export const assetTableManagementOptions = {
  name: "AssetTableManagement",
  model: Schema.Struct({
    replaceId: Schema.NullOr(Schema.String),
    edit: Schema.NullOr(
      Schema.Struct({
        id: Schema.String,
        original: Schema.String,
        name: Schema.String,
        status: Schema.Literals(["idle", "invalid", "saving", "failed"]),
      }),
    ),
    deleting: Schema.Boolean,
    failed: Schema.Boolean,
  }),
  message: Manage,
  events: UiSchema.TaggedEnum({
    ActionRequested: { action: AssetActionSchema, assetId: Schema.String },
    DeleteSelected: { assetIds: Schema.Array(Schema.String) },
  }),
  restore: false,
} as const;

export const assetTableLibraryOptions = {
  name: "AssetTableLibraryRead",
  props: AssetTablePropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
  queries: {
    library: assetLibraryQuery((props: AssetTableSharedProps) =>
      props.assets === undefined ? props.access : undefined,
    ),
  },
} as const;

export const assetTableLibraryBehaviours = {
  init: () => null,
  update: () => null,
};

const management = Component.define(assetTableManagementOptions);
type ManagementModel = typeof assetTableManagementOptions.model.Type;
type ManagementMessage = typeof Manage.Type;
type ManagementEvent = typeof assetTableManagementOptions.events.Type;
const managementUpdate: (
  context: Component.Update<
    ManagementModel,
    ManagementMessage,
    ManagementEvent,
    {}
  >,
  message: ManagementMessage,
) =>
  | ManagementModel
  | Component.Step<
      ManagementModel,
      ManagementMessage,
      ManagementEvent,
      RemoveAssetRows | RenameAssetRow
    > = management.update({
  Replace: ($, { id }) => $.evolve({ replaceId: id }),
  Edit: ($, { id, name }) =>
    $.model.edit?.status === "saving"
      ? $.model
      : $.evolve({ edit: { id, original: name, name, status: "idle" } }),
  ChangeName: ($, { name }) => {
    const edit = $.model.edit;
    return !edit || edit.status === "saving"
      ? $.model
      : $.evolve({ edit: { ...edit, name, status: "idle" } });
  },
  CloseEdit: ($) =>
    $.model.edit?.status === "saving" ? $.model : $.evolve({ edit: null }),
  SaveName: ($) => {
    const edit = $.model.edit;
    if (!edit || edit.status === "saving") return $.model;
    if (edit.name === edit.original) return $.evolve({ edit: null });
    const result = Schema.decodeResult(AssetNameSchema)(edit.name);
    if (result._tag === "Failure")
      return $.evolve({ edit: { ...edit, status: "invalid" } });
    if (result.success === edit.original) return $.evolve({ edit: null });
    return $.evolve({ edit: { ...edit, status: "saving" } }).run(
      RenameAssetRow.make({ id: edit.id, name: result.success }),
    );
  },
  NameSaved: ($, { failed }) => {
    const edit = $.model.edit;
    return edit?.status === "saving"
      ? $.evolve({ edit: failed ? { ...edit, status: "failed" } : null })
      : $.model;
  },
  Delete: ($, { ids }) =>
    $.model.deleting
      ? $.model
      : $.evolve({ deleting: true, failed: false }).run(
          RemoveAssetRows.make({ ids }),
        ),
  Deleted: ($, { failed }) => $.evolve({ deleting: false, failed }),
  ActionRequested: ($, event) => $.emit(event),
  DeleteSelected: ($, event) => $.emit(event),
});
export const assetTableManagementBehaviours = {
  init: (): ManagementModel => ({
    replaceId: null,
    edit: null,
    deleting: false,
    failed: false,
  }),
  update: managementUpdate,
};
export { Manage as AssetTableManagementMessage };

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
    edit: "Edit",
    renameDescription: "Change the name without replacing the file.",
    renameInvalid:
      "Enter a name of 1–255 characters without slashes or control characters.",
    renameFailed: "Could not rename the asset. Try again.",
    save: "Save",
    replace: "Replace",
    delete: "Delete",
    deleteSelected: "Delete selected",
    empty: "No assets found.",
    emptyDescription: "Files will appear here after they’re uploaded.",
    loadFailed: "Could not load assets.",
    deleteFailed: "Some assets could not be deleted.",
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
    edit: "Modifier",
    renameDescription: "Changez le nom sans remplacer le fichier.",
    renameInvalid:
      "Saisissez un nom de 1 à 255 caractères, sans barre oblique ni caractère de contrôle.",
    renameFailed: "Impossible de renommer le fichier. Réessayez.",
    save: "Enregistrer",
    replace: "Remplacer",
    delete: "Supprimer",
    deleteSelected: "Supprimer la sélection",
    empty: "Aucun fichier trouvé.",
    emptyDescription: "Les fichiers apparaîtront ici après leur téléversement.",
    loadFailed: "Impossible de charger les fichiers.",
    deleteFailed: "Certains fichiers n’ont pas pu être supprimés.",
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

export const AssetTableEvents = assetTableManagementOptions.events.annotate({
  identifier: "AssetTableEvents",
});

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
      const href = Redacted.value(url);
      link.href = href;
      link.download = name;
      if (!href.startsWith("/")) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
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
      const asset = $.props.assets?.find(({ id }) => id === assetId);
      if (!asset) return $.model;
      const url = assetUrl(asset);
      if (!url) return $.model;
      if (action === "download")
        return $.run(
          downloadAsset.make({
            url: Redacted.make(
              url === `/api/assets/${assetId}/file` ? `${url}?download=1` : url,
            ),
            name: asset.name,
          }),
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
