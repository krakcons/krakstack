import { useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AssetInput } from "./react";
import {
  bulkUploadMessages,
  initialAssets,
  mockScanningUploader,
  mockUploader,
  uploadDialogExample,
} from "./index.preview";

const UploadDialogPreview = () => {
  const props = uploadDialogExample(getLocale());
  return (
    <AssetInput
      {...props}
      uploader={{ ...mockScanningUploader, ...props.uploader }}
    />
  );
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
        scanBeforeProcessing: true,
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
  const [assets, setAssets] = useState(initialAssets);
  const [value, setValue] = useState<string[]>([]);
  const locale = getLocale();
  return (
    <AssetInput
      multiple
      assets={assets}
      label={m.asset_input_preview_bulk_title()}
      locale={locale}
      value={value}
      onChange={setValue}
      uploader={{
        ...mockUploader,
        scanBeforeProcessing: true,
        messages: bulkUploadMessages(locale),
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

export const Preview = () => (
  <div className="grid min-w-0 grid-cols-1 gap-6">
    <UploadDialogPreview />
    <DocumentPreview />
    <BulkUploadPreview />
  </div>
);
