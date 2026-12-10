import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Input } from "@/components/effectcn/input";
import { m } from "@/paraglide/messages";
import { QRCode } from "./html";
import { initialQrCodeUrl, qrCodePreviewProps } from "./index.preview";

export const Preview = Html.component({
  name: "QRCodePreview",
  model: Schema.String,
  message: Schema.String,
}).make({
  init: () => initialQrCodeUrl,
  update: (_, url) => url,
  view: (h, url) =>
    h.div.class("grid w-full max-w-sm justify-items-start gap-4").children(
      h.label.class("grid w-full gap-2 text-sm font-medium").children(
        m.qr_code_preview_url(),
        Input(h, {
          element: h.input.attrs({ type: "url" }),
          props: { value: url },
          onUpdate: ({ value }) => value,
        }),
      ),
      QRCode(h, { props: qrCodePreviewProps(url) }),
    ),
});
