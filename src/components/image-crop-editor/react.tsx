import { useCallback, useEffect, useRef, useState } from "react";
import { AsyncActionButton } from "@/components/ui/async-action-button";
import { Button } from "@/components/ui/button";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  defaultCrop,
  dragImageCrop,
  exportCropPng,
  getImageCropGeometry,
  getImageCropMessages,
  imageCropTransform,
  rotateCrop,
} from "./index";
import type { ImageCropEditorSharedProps, ImageCropState } from "./schema";
export type { ImageCropState, ImageCropEditorMessages } from "./schema";
export { getImageCropGeometry } from "./index";

export type ImageCropEditorProps = ImageCropEditorSharedProps & {
  onValueChange: (value: ImageCropState) => void;
  onExport: (blob: Blob) => void | Promise<void>;
};

// Changing source remounts loading/export state, preventing stale image exports.
export const ImageCropEditor = (props: ImageCropEditorProps) => (
  <ImageCropSession key={props.src} {...props} />
);

const ImageCropSession = ({
  src,
  label,
  value,
  onValueChange,
  onExport,
  aspectRatio = 1,
  maxOutputSize = 2048,
  disabled,
  className,
  locale: override,
  messages,
}: ImageCropEditorProps) => {
  const locale = useKrakstackLocale(override);
  const copy = getImageCropMessages(locale, messages);
  const image = useRef<HTMLImageElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>();
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  // Cached/SSR images can finish before React attaches the load listener.
  const attachImage = useCallback((element: HTMLImageElement | null) => {
    image.current = element;
    if (!element?.complete) return;
    if (element.naturalWidth > 0) {
      setSize({ width: element.naturalWidth, height: element.naturalHeight });
    } else setFailed(true);
  }, []);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const drag = useRef<{
    pointerId: number;
    x: number;
    y: number;
    value: ImageCropState;
  } | null>(null);
  const crop = size
    ? getImageCropGeometry(size.width, size.height, value, aspectRatio)
    : undefined;
  const transform = size
    ? imageCropTransform(size.width, size.height, value.rotation)
    : undefined;
  const locked = disabled || pending;
  return (
    <div data-slot="image-crop-editor" className={className}>
      <img
        key={src}
        ref={attachImage}
        src={src}
        crossOrigin="anonymous"
        alt=""
        className="hidden"
        onLoad={(event) =>
          setSize({
            width: event.currentTarget.naturalWidth,
            height: event.currentTarget.naturalHeight,
          })
        }
        onError={() => {
          setFailed(true);
          setSize(undefined);
        }}
      />
      <div className="grid min-w-0 gap-4">
        {crop && size ? (
          <svg
            data-slot="image-crop-preview"
            role="img"
            aria-label={label}
            viewBox={`${crop.x} ${crop.y} ${crop.width} ${crop.height}`}
            className="bg-muted mx-auto w-full max-w-md touch-none overflow-hidden rounded-lg border select-none"
            style={{
              aspectRatio: crop.width / crop.height,
              cursor: locked ? "default" : "move",
            }}
            onPointerDown={(event) => {
              if (locked || !event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = {
                pointerId: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                value,
              };
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (locked || !start || start.pointerId !== event.pointerId)
                return;
              onValueChange(
                dragImageCrop(
                  start.value,
                  crop,
                  event.currentTarget.getBoundingClientRect().width,
                  event.clientX - start.x,
                  event.clientY - start.y,
                ),
              );
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          >
            <image
              href={src}
              width={size.width}
              height={size.height}
              transform={transform}
            />
          </svg>
        ) : (
          <p role={failed ? "alert" : "status"}>
            {failed ? copy.loadError : copy.loading}
          </p>
        )}
        <p
          data-slot="image-crop-help"
          className="text-muted-foreground text-sm"
        >
          {copy.help}
        </p>
        <fieldset
          data-slot="image-crop-controls"
          disabled={locked || !crop}
          className="grid min-w-0 gap-3"
        >
          {(["zoom", "x", "y"] as const).map((key) => (
            <label key={key} className="grid gap-1 text-sm">
              <span>
                {key === "zoom"
                  ? copy.zoom
                  : key === "x"
                    ? copy.horizontal
                    : copy.vertical}
              </span>
              <input
                data-slot="image-crop-slider"
                data-control={key}
                type="range"
                min={key === "zoom" ? 1 : 0}
                max={key === "zoom" ? 4 : 100}
                step={key === "zoom" ? 0.01 : 1}
                value={value[key]}
                onChange={(event) =>
                  onValueChange({
                    ...value,
                    [key]: event.currentTarget.valueAsNumber,
                  })
                }
                className="accent-primary w-full"
              />
            </label>
          ))}
          <div data-slot="image-crop-actions" className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onValueChange(rotateCrop(value))}
            >
              {copy.rotate}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onValueChange(defaultCrop)}
            >
              {copy.reset}
            </Button>
          </div>
        </fieldset>
        <AsyncActionButton
          locale={locale}
          disabled={disabled || !crop}
          onPendingChange={setPending}
          messages={{ [locale]: { error: copy.exportError } }}
          onAction={async () => {
            if (!crop || !image.current || !size) return;
            const blob = await exportCropPng(
              image.current,
              value,
              aspectRatio,
              maxOutputSize,
            );
            if (mounted.current) await onExport(blob);
          }}
        >
          {copy.export}
        </AsyncActionButton>
      </div>
    </div>
  );
};
