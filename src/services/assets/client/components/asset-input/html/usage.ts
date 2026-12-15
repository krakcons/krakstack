import { Redacted, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { assetLibraryLayer } from "@krak-stack/registry/assets/commands";
import type { AssetLibraryAccess } from "@krak-stack/registry/assets/queries";
import {
  AssetInput,
  assetUploadLayer,
  AssetInputItemSchema,
  type AssetInputItem,
  type AssetUploadOptions,
} from "@krak-stack/registry/assets/asset-input/html";

const Selection = UiSchema.TaggedEnum({
  Changed: { ids: Schema.Array(Schema.String) },
});

// The app provides its authenticated AssetsClient to this component.
export const makeConnectedAssetField = (
  label: string,
  access: AssetLibraryAccess,
) =>
  Html.component({
    name: "ConnectedAssetField",
    model: Schema.Array(Schema.String),
    message: Selection,
    restore: false,
  })
    .make({
      init: () => [],
      update: { Changed: (_, { ids }) => ids },
      view: (h, ids) =>
        AssetInput(h, {
          props: { label, access, value: ids, multiple: true },
          onEmit: (event) =>
            Selection.Changed({
              ids:
                event._tag === "Changed"
                  ? event.ids
                  : [...new Set([...ids, event.assetId])],
            }),
        }),
    })
    .pipe(Component.provide(assetLibraryLayer));

const Message = UiSchema.TaggedEnum({
  Changed: { ids: Schema.Array(Schema.String) },
  Published: { asset: AssetInputItemSchema },
});
const Model = Schema.Struct({
  ids: Schema.Array(Schema.String),
  assets: Schema.Array(AssetInputItemSchema),
});

export const makeAssetField = <Context>(
  label: string,
  assets: readonly AssetInputItem[],
  transport: Pick<AssetUploadOptions<Context>, "upload" | "publish">,
) => {
  const Input = AssetInput.pipe(Component.provide(assetUploadLayer(transport)));
  return Html.component({
    name: "AssetField",
    model: Model,
    message: Message,
    restore: false,
  }).make({
    init: () => ({ ids: [], assets }),
    update: {
      Changed: ($, { ids }) => ({ ...$.model, ids }),
      Published: ($, { asset }) => ({
        assets: [...$.model.assets, asset],
        ids: [...new Set([...$.model.ids, asset.id])],
      }),
    },
    view: (h, model) =>
      Input(h, {
        props: {
          label,
          assets: model.assets,
          multiple: true,
          value: model.ids,
          uploader: { accept: "application/pdf" },
        },
        onEmit: (event) => {
          if (event._tag === "Changed")
            return Message.Changed({ ids: event.ids });
          const file = Redacted.value(event.file);
          return Message.Published({
            asset: { id: event.assetId, name: file.name, mimeType: file.type },
          });
        },
      }),
  });
};
