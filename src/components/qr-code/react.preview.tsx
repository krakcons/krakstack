import { useState } from "react";
import { Input } from "@/components/ui/input";
import { m } from "@/paraglide/messages";
import { initialQrCodeUrl, qrCodePreviewProps } from "./index.preview";
import { QRCode } from "./react";

export const Preview = () => {
  const [url, setUrl] = useState(initialQrCodeUrl);
  return (
    <div className="grid w-full max-w-sm justify-items-start gap-4">
      <label className="grid w-full gap-2 text-sm font-medium">
        {m.qr_code_preview_url()}
        <Input
          type="url"
          value={url}
          onChange={(event) => setUrl(event.currentTarget.value)}
        />
      </label>
      <QRCode {...qrCodePreviewProps(url)} />
    </div>
  );
};
