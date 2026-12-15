import { Schema } from "effect";
import { View } from "effect/ui";
import { Html } from "effect/ui/html";
import { qrCodeGeometry } from "../index";
import { QRCodePropsSchema } from "../schema";

export type { QRCodeProps } from "../schema";

export const QRCode = Html.component({
  name: "QRCode",
  props: QRCodePropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const { value, label, size = 176, className } = h.props;
    const qr = qrCodeGeometry(value);
    if (!qr) return View.text("");
    return h.svg
      .class(className ?? "")
      .attrs({
        role: "img",
        "aria-label": label,
        width: String(size),
        height: String(size),
        viewBox: `0 0 ${qr.width} ${qr.width}`,
        "shape-rendering": "crispEdges",
      })
      .children(
        h.rect.attrs({
          width: String(qr.width),
          height: String(qr.width),
          fill: "white",
        }),
        h.path.attrs({ d: qr.path, fill: "black" }),
      );
  },
});
