import { useState } from "react";
import {
  AssetInput,
  type AssetInputItem,
  type AssetInputProps,
  type AssetUploadOptions,
} from "@krak-stack/registry/assets/asset-input/react";
import type {
  AssetLibraryAccess,
  AssetLibraryRuntime,
} from "@krak-stack/registry/assets/queries";

export const ConnectedDocumentField = ({
  runtime,
  access,
}: {
  runtime: AssetLibraryRuntime;
  access: AssetLibraryAccess;
}) => {
  const [value, setValue] = useState("");
  return (
    <AssetInput
      runtime={runtime}
      access={access}
      kind="document"
      label="Document"
      value={value}
      onChange={setValue}
    />
  );
};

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
