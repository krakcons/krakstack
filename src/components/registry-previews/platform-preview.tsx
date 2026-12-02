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
import { getHtmlInstallItem } from "@/lib/registry-installation";
import {
  getRegistryRendererDirectory,
  type RegistryItem,
} from "@/lib/registry";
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

export const getPlatformPreview = (
  item: RegistryItem,
): PreviewModule | undefined => {
  const react = getRegistryRendererDirectory(item, "react");
  if (!react) return;
  const ReactPreview = reactPreviews.get(`../${react}/react.preview.tsx`);
  const reactUsage = usage[`../${react}/react.usage.tsx`];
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
