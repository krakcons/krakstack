import { Effect } from "effect";
import { useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AssetInput } from "./react";
import type { AssetUploadOptions } from "./upload";

const initialAssets = [
  { id: "1", name: "Guide.pdf", mimeType: "application/pdf" },
  { id: "2", name: "FAQ.txt", mimeType: "text/plain" },
  { id: "3", name: "Logo.png", mimeType: "image/png" },
];

const mockUploader: Pick<AssetUploadOptions<string>, "upload" | "publish"> = {
  upload: async (_file, { signal, onProgress }) => {
    for (const percent of [25, 60, 100]) {
      await Effect.runPromise(Effect.sleep("250 millis"), { signal });
      onProgress(percent);
    }
    return crypto.randomUUID();
  },
  publish: async (assetId, signal) => {
    await Effect.runPromise(Effect.sleep("600 millis"), { signal });
    return { status: "published", assetId };
  },
};

const DocumentPreview = () => {
  const [assets, setAssets] = useState(initialAssets);
  const [value, setValue] = useState("");
  return (
    <AssetInput
      assets={assets}
      kind="document"
      label={m.file_picker_preview_document_title()}
      locale={getLocale()}
      value={value}
      onChange={setValue}
      uploader={{
        ...mockUploader,
        accept: "application/pdf,text/plain",
        onPublished: (id, file) => {
          setAssets((current) => [
            ...current,
            { id, name: file.name, mimeType: file.type },
          ]);
        },
      }}
    />
  );
};

const BulkUploadPreview = () => {
  const [value, setValue] = useState<string[]>([]);
  const locale = getLocale();
  return (
    <AssetInput
      multiple
      assets={initialAssets}
      label={m.asset_input_preview_bulk_title()}
      locale={locale}
      value={value}
      onChange={setValue}
      uploader={{
        ...mockUploader,
        messages: {
          [locale]: {
            dialogTitle: m.asset_input_preview_upload_files(),
            dialogDescription: m.asset_input_preview_upload_description(),
          },
        },
      }}
    />
  );
};

export const Preview = () => (
  <div className="grid min-w-0 grid-cols-1 gap-6">
    <DocumentPreview />
    <BulkUploadPreview />
  </div>
);
