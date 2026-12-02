import { createClientOnlyFn } from "@tanstack/react-start";
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  lazy,
  Suspense,
  useCallback,
  type ComponentType,
  type LazyExoticComponent,
} from "react";
import { PlatformExample } from "@/components/registry-example";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { HtmlPreview } from "./html-preview";

type PreviewModule = {
  ReactPreview: LazyExoticComponent<ComponentType>;
  reactUsage: string;
  html?: {
    usage: string;
    load: () => Promise<HtmlPreviewModule>;
  };
};

type HtmlPreviewModule = {
  Preview: Component.Members<
    string,
    {},
    null,
    never,
    never,
    never,
    Html.Elements
  >;
};

const reactPreviews = new Map(
  Object.entries(
    import.meta.glob<ComponentType>("../*/react.preview.tsx", {
      import: "Preview",
    }),
  ).map(([path, load]) => [
    path,
    lazy(async () => ({ default: await load() })),
  ]),
);
const htmlPreviews: Partial<Record<string, () => Promise<HtmlPreviewModule>>> =
  import.meta.glob<HtmlPreviewModule>("../*/html.preview.ts");
const usage = import.meta.glob<string>(
  ["../*/react.usage.tsx", "../*/html.usage.ts"],
  {
    eager: true,
    import: "default",
    query: "?raw",
  },
);

export const getPlatformPreview = (item: {
  files?: readonly { path: string }[];
}): PreviewModule | undefined => {
  for (const { path } of item.files ?? []) {
    if (!path.startsWith("src/components/")) continue;
    const directory = path
      .replace(/^src\/components\//, "../")
      .replace(/\/[^/]+$/, "");
    const ReactPreview = reactPreviews.get(`${directory}/react.preview.tsx`);
    const loadHtmlPreview = htmlPreviews[`${directory}/html.preview.ts`];
    const reactUsage = usage[`${directory}/react.usage.tsx`];
    const htmlUsage = usage[`${directory}/html.usage.ts`];
    if (ReactPreview && reactUsage) {
      return {
        ReactPreview,
        reactUsage,
        ...(loadHtmlPreview && htmlUsage
          ? { html: { load: loadHtmlPreview, usage: htmlUsage } }
          : {}),
      };
    }
  }
};

const loadHost = createClientOnlyFn(() => import("./html-preview.client"));

const HtmlPlatformPreview = ({
  load,
}: {
  load: NonNullable<PreviewModule["html"]>["load"];
}) => {
  const locale = getLocale();
  const mount = useCallback(
    async (target: HTMLElement, signal: AbortSignal) => {
      const [{ mountHtmlPreview }, { Preview }] = await Promise.all([
        loadHost(),
        load(),
      ]);
      signal.throwIfAborted();
      return mountHtmlPreview(Preview, target);
    },
    [load],
  );
  return <HtmlPreview key={locale} mount={mount} />;
};

export const RegistryPlatformPreview = ({
  preview: { ReactPreview, reactUsage, html },
}: {
  preview: PreviewModule;
}) => {
  return (
    <PlatformExample
      platforms={[
        {
          id: "react",
          label: m.support_preview_platform_react(),
          preview: (
            <Suspense
              fallback={<div className="min-h-24" aria-hidden="true" />}
            >
              <ReactPreview />
            </Suspense>
          ),
          usage: reactUsage,
          language: "tsx",
        },
        ...(html
          ? [
              {
                id: "html",
                label: m.support_preview_platform_html(),
                preview: <HtmlPlatformPreview load={html.load} />,
                usage: html.usage,
                language: "ts",
              } as const,
            ]
          : []),
      ]}
    />
  );
};
