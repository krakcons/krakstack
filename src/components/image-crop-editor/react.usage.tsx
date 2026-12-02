import { useState } from "react";
import {
  ImageCropEditor,
  type ImageCropState,
} from "@krak-stack/registry/image-crop-editor/react";

export const CropLogo = ({
  imageUrl,
  saveImage,
}: {
  imageUrl: string;
  saveImage: (blob: Blob) => void | Promise<void>;
}) => {
  const [crop, setCrop] = useState<ImageCropState>({
    x: 50,
    y: 50,
    zoom: 1,
    rotation: 0,
  });

  return (
    <ImageCropEditor
      src={imageUrl}
      label="Organization logo"
      value={crop}
      onValueChange={setCrop}
      onExport={saveImage}
      aspectRatio={1}
    />
  );
};
