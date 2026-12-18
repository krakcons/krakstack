import { Suspense, type ReactNode } from "react";
import {
  EffectHtmlIsland,
  type MountPreview,
  type RenderedHtmlPreview,
} from "@/components/island/react";

export {
  makeEffectHtmlIslandMount as makeHtmlPreviewMount,
  type MountPreview,
  type RenderedHtmlPreview,
} from "@/components/island/react";

type PlatformPreviewProps =
  | { platform: "react"; children: ReactNode; fallback?: ReactNode }
  | {
      platform: "html";
      mount: MountPreview;
      rendered?: RenderedHtmlPreview | undefined;
      labels: { loading: string; failed: string };
    };

export const PlatformPreview = (props: PlatformPreviewProps) => (
  <div
    className="registry-example-preview bg-background rounded-lg border p-5 sm:p-8"
    data-live-preview=""
  >
    {props.platform === "react" ? (
      <Suspense
        fallback={
          props.fallback ?? <div className="min-h-24" aria-hidden="true" />
        }
      >
        {props.children}
      </Suspense>
    ) : (
      <EffectHtmlIsland
        mount={props.mount}
        rendered={props.rendered}
        messages={{ en: props.labels }}
      />
    )}
  </div>
);
