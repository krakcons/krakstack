import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { QRCode } from "./html";
import { qrCodePreviewProps } from "./index.preview";

export const Preview = Html.component({
  name: "QRCodePreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => QRCode(h, { props: qrCodePreviewProps() }),
});
