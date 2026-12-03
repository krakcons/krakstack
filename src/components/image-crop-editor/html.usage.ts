import { Schema } from "effect";
import { Html } from "effect/ui/html";
import {
  defaultCrop,
  ImageCropBlob,
  ImageCropEditor,
  ImageCropEvents,
  ImageCropStateSchema,
} from "@krak-stack/registry/image-crop-editor/html";

const Model = Schema.Struct({
  crop: ImageCropStateSchema,
  exported: Schema.NullOr(ImageCropBlob),
}).annotate({ identifier: "AvatarCropModel" });

export const AvatarCrop = Html.component({
  name: "AvatarCrop",
  model: Model,
  message: ImageCropEvents,
  restore: false,
}).make({
  init: (): typeof Model.Type => ({ crop: defaultCrop, exported: null }),
  update: {
    ValueChanged: ($, { value }) => $.evolve({ crop: value }),
    // Pass the redacted PNG to the host's upload command as needed.
    Export: ($, { blob }) => $.evolve({ exported: blob }),
  },
  view: (h, { crop }) =>
    ImageCropEditor(h, {
      props: {
        src: "/avatar.png",
        label: "Crop your avatar",
        value: crop,
        maxOutputSize: 512,
      },
      onEmit: (event) => event,
    }),
});
