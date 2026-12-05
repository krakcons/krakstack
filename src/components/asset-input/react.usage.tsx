import { useState } from "react";
import {
  AssetInput,
  type AssetInputItem,
  type AssetInputProps,
  type AssetUploadOptions,
} from "@krak-stack/registry/asset-input/react";

export const DocumentField = <Context,>({
  assets,
  label,
  upload,
  publish,
  refreshAssets,
}: {
  assets: readonly AssetInputItem[];
  label: string;
  refreshAssets: () => void;
} & Pick<
  NonNullable<AssetInputProps<Context>["uploader"]>,
  "upload" | "publish"
>) => {
  const [value, setValue] = useState("");
  return (
    <AssetInput
      assets={assets}
      kind="document"
      label={label}
      value={value}
      onChange={setValue}
      uploader={{
        accept: "application/pdf",
        upload,
        publish,
        onPublished: refreshAssets,
      }}
    />
  );
};

export const LibraryUpload = <Context,>({
  label,
  uploader,
}: {
  label: string;
  uploader: AssetUploadOptions<Context>;
}) => <AssetInput label={label} multiple uploader={uploader} />;
