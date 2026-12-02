import { createClientOnlyFn, createIsomorphicFn } from "@tanstack/react-start";
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Suspense, use, useCallback, type ComponentType } from "react";
import { PlatformExample } from "@/components/registry-example";
import { getHtmlInstallItem } from "@/lib/registry-installation";
import {
  getRegistryRendererDirectory,
  type RegistryItem,
} from "@/lib/registry";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { HtmlPreview, type RenderedHtmlPreview } from "./html-preview";

type PreviewModule = {
  ReactPreview: ComponentType;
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
  ).map(([path, load]) => {
    let loaded: ComponentType | undefined;
    let pending: Promise<ComponentType> | undefined;
    const preload = () =>
      (pending ??= load().then((Preview) => (loaded = Preview)));
    const Preview = () => {
      const Render = loaded ?? use(preload());
      return <Render />;
    };
    return [path, { preload, Preview }];
  }),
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

const getReactPreview = (item: RegistryItem) => {
  const directory = getRegistryRendererDirectory(item, "react");
  return directory
    ? {
        module: reactPreviews.get(`../${directory}/react.preview.tsx`),
        usage: usage[`../${directory}/react.usage.tsx`],
      }
    : undefined;
};

export const preloadReactPreview = (item: RegistryItem) =>
  getReactPreview(item)?.module?.preload();

export const getPlatformPreview = (
  item: RegistryItem,
): PreviewModule | undefined => {
  const react = getReactPreview(item);
  if (!react) return;
  const ReactPreview = react.module?.Preview;
  const reactUsage = react.usage;
  if (!ReactPreview || !reactUsage) return;

  const html = getRegistryRendererDirectory(
    getHtmlInstallItem(item.name),
    "html",
  );
  const load = html && htmlPreviews[`../${html}/html.preview.ts`];
  const htmlUsage = html && usage[`../${html}/html.usage.ts`];
  return {
    ReactPreview,
    reactUsage,
    html: load && htmlUsage ? { load, usage: htmlUsage } : undefined,
  };
};

const loadHost = createClientOnlyFn(() => import("./html-preview.client"));

export const getRenderedHtmlPreview = createIsomorphicFn()
  .server(async (item: RegistryItem) => {
    const load = getPlatformPreview(item)?.html?.load;
    if (!load) return;
    const [{ renderHtmlPreview }, { Preview }] = await Promise.all([
      import("./html-preview.server"),
      load(),
    ]);
    return renderHtmlPreview(Preview);
  })
  .client((): undefined => undefined);

const HtmlPlatformPreview = ({
  load,
  rendered,
}: {
  load: NonNullable<PreviewModule["html"]>["load"];
  rendered?: RenderedHtmlPreview | undefined;
}) => {
  const locale = getLocale();
  const mount = useCallback(
    async (
      target: HTMLElement,
      signal: AbortSignal,
      state?: RenderedHtmlPreview["state"],
    ) => {
      const [{ mountHtmlPreview }, { Preview }] = await Promise.all([
        loadHost(),
        load(),
      ]);
      signal.throwIfAborted();
      return mountHtmlPreview(Preview, target, signal, state);
    },
    [load],
  );
  return <HtmlPreview key={locale} mount={mount} rendered={rendered} />;
};

export const RegistryPlatformPreview = ({
  preview: { ReactPreview, reactUsage, html },
  renderedHtml,
}: {
  preview: PreviewModule;
  renderedHtml?: RenderedHtmlPreview | undefined;
}) => {
  return (
    <PlatformExample
      platforms={[
        {
          id: "react",
          label: m.registry_docs_platform_react(),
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
                label: m.registry_docs_platform_html(),
                preview: (
                  <HtmlPlatformPreview
                    load={html.load}
                    rendered={renderedHtml}
                  />
                ),
                usage: html.usage,
                language: "ts",
              } as const,
            ]
          : []),
      ]}
    />
  );
};
