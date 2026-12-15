import { QRCode } from "@krak-stack/registry/qr-code/react";

export const Example = ({ url, label }: { url: string; label: string }) => (
  <QRCode value={url} label={label} />
);
