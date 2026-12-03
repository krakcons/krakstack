import { useEffect, useState } from "react";
import { ImageCropEditor, type ImageCropState } from "./react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { defaultCrop } from "./index";
import { cropPreviewSource } from "./index.preview";

export const Preview = () => {
  const [value, setValue] = useState<ImageCropState>(defaultCrop);
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);
  return (
    <div className="grid gap-4">
      <ImageCropEditor
        src={cropPreviewSource}
        label={m.new_components_crop()}
        locale={getLocale()}
        value={value}
        onValueChange={setValue}
        onExport={(blob) => setUrl(URL.createObjectURL(blob))}
      />
      {url && (
        <figure className="grid gap-2">
          <img
            src={url}
            alt={m.new_components_crop_result()}
            className="size-32 rounded-lg border"
          />
          <figcaption className="text-muted-foreground text-sm">
            {m.new_components_crop_result()}
          </figcaption>
        </figure>
      )}
    </div>
  );
};
