import { m } from "@/paraglide/messages";

export const initialQrCodeUrl = "https://krakstack.net";

export const qrCodePreviewProps = (url: string) => ({
  value: url,
  label: m.qr_code_preview_label(),
});
