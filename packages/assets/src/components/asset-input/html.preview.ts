import { Redacted, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AssetInput, assetUploadLayer } from "./html";
import {
  bulkUploadMessages,
  initialAssets,
  mockScanningUploader,
  mockUploader,
  uploadDialogExample,
} from "./index.preview";
import { AssetInputItemSchema } from "./schema";

const Message = UiSchema.TaggedEnum({
  Changed: { multiple: Schema.Boolean, ids: Schema.Array(Schema.String) },
  Published: { multiple: Schema.Boolean, asset: AssetInputItemSchema },
});
const Field = Schema.Struct({
  assets: Schema.Array(AssetInputItemSchema),
  ids: Schema.Array(Schema.String),
});
const input = AssetInput.pipe(
  Component.provide(assetUploadLayer(mockUploader)),
);
const scanningInput = AssetInput.pipe(
  Component.provide(assetUploadLayer(mockScanningUploader)),
);

export const Preview = Html.component({
  name: "AssetInputPreview",
  model: Schema.Struct({ single: Field, bulk: Field }),
  message: Message,
  restore: false,
}).make({
  init: () => ({
    single: { assets: initialAssets, ids: [] },
    bulk: { assets: initialAssets, ids: [] },
  }),
  update: {
    Changed: ($, { multiple, ids }) => {
      const key = multiple ? "bulk" : "single";
      return { ...$.model, [key]: { ...$.model[key], ids } };
    },
    Published: ($, { multiple, asset }) => {
      const key = multiple ? "bulk" : "single";
      const field = $.model[key];
      return {
        ...$.model,
        [key]: {
          assets: [...field.assets, asset],
          ids: multiple ? [...new Set([...field.ids, asset.id])] : [asset.id],
        },
      };
    },
  },
  view: (h, model) => {
    const locale = getLocale();
    const example = (multiple: boolean) => {
      const { assets, ids } = multiple ? model.bulk : model.single;
      return input(h, {
        key: multiple ? "bulk" : "single",
        props: {
          assets,
          locale,
          multiple,
          label: multiple
            ? m.asset_input_preview_bulk_title()
            : m.file_picker_preview_document_title(),
          kind: multiple ? undefined : "document",
          value: multiple ? ids : (ids[0] ?? ""),
          uploader: multiple
            ? {
                scanBeforeProcessing: true,
                messages: bulkUploadMessages(locale),
              }
            : {
                scanBeforeProcessing: true,
                accept: "application/pdf,text/plain",
              },
        },
        onEmit: (event) => {
          if (event._tag === "Changed")
            return Message.Changed({ multiple, ids: event.ids });
          const file = Redacted.value(event.file);
          return Message.Published({
            multiple,
            asset: { id: event.assetId, name: file.name, mimeType: file.type },
          });
        },
      });
    };
    return h.div
      .class("grid min-w-0 grid-cols-1 gap-6")
      .children(
        scanningInput(h, {
          key: "upload-dialog",
          props: uploadDialogExample(locale),
        }),
        example(false),
        example(true),
      );
  },
});
