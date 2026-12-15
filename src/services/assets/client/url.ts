import { Schema } from "effect";
import { AssetHttpUrl, AssetRelativeUrl } from "../schema";

export const isAssetHttpUrl = Schema.is(AssetHttpUrl);
export const isAssetRelativeUrl = Schema.is(AssetRelativeUrl);
export const assetUrl = ({ url }: { readonly url?: string | undefined }) =>
  isAssetHttpUrl(url) || isAssetRelativeUrl(url) ? url : undefined;

export const assetImage = (asset: {
  mimeType: string;
  url?: string | undefined;
  updatedAt?: Date | undefined;
}): { imageSrc?: string } => {
  const url = asset.mimeType.trim().toLowerCase().startsWith("image/")
    ? assetUrl(asset)
    : undefined;
  if (!url) return {};
  const version = asset.updatedAt?.getTime();
  // Only version our canonical file route. Leave external URLs (including signed ones) intact.
  const imageSrc =
    version !== undefined &&
    Number.isFinite(version) &&
    /^\/api\/assets\/[^/?#]+\/file$/.test(url)
      ? `${url}?v=${version}`
      : url;
  return { imageSrc };
};
