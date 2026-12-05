import { Schema } from "effect";
import { AssetHttpUrl, AssetRelativeUrl } from "./schema";

export const isAssetHttpUrl = Schema.is(AssetHttpUrl);
export const isAssetRelativeUrl = Schema.is(AssetRelativeUrl);
export const assetUrl = ({ url }: { readonly url?: string | undefined }) =>
  isAssetHttpUrl(url) || isAssetRelativeUrl(url) ? url : undefined;

export const assetImage = (asset: {
  mimeType: string;
  url?: string | undefined;
}): { imageSrc?: string } => {
  const imageSrc = asset.mimeType.trim().toLowerCase().startsWith("image/")
    ? assetUrl(asset)
    : undefined;
  return imageSrc ? { imageSrc } : {};
};
