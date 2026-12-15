import { qrCodeGeometry } from "../index";
import type { QRCodeProps } from "../schema";

export type { QRCodeProps } from "../schema";

export const QRCode = ({
  value,
  label,
  size = 176,
  className,
}: QRCodeProps) => {
  const qr = qrCodeGeometry(value);
  if (!qr) return null;
  return (
    <svg
      role="img"
      aria-label={label}
      className={className}
      width={size}
      height={size}
      viewBox={`0 0 ${qr.width} ${qr.width}`}
      // oxlint-disable-next-line anti-slop/no-shape-in-symbol-names -- Standard SVG attribute.
      shapeRendering="crispEdges"
    >
      <rect width={qr.width} height={qr.width} fill="white" />
      <path d={qr.path} fill="black" />
    </svg>
  );
};
