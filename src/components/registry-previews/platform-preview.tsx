import { createClientOnlyFn, createIsomorphicFn } from "@tanstack/react-start";
import { getRouteApi } from "@tanstack/react-router";
import { Schema } from "effect";
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  Suspense,
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  type ComponentType,
} from "react";
import { useRegistryTabPreference } from "@/hooks/use-registry-tab-preference";
import { ComponentExample } from "./component-example";
import { getHtmlInstallItem } from "@/lib/registry-installation";
import { getRegistryRendererPath, type RegistryItem } from "@/lib/registry";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { HtmlPreview, type RenderedHtmlPreview } from "./html-preview";
import { ReactPreviewDevTools } from "./react-preview-devtools";
import { tablePreviewQuery } from "@/components/data-table/query.preview";
import { DataTableQuerySchema } from "@/components/data-table/schema";

type PreviewModule = {
  ReactPreview: ComponentType;
  reactUsage: string;
  html?: {
    usage: string;
    load: () => Promise<HtmlPreviewModule>;
    tableQuery: boolean;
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
    import.meta.glob<ComponentType>(
      [
        "/src/components/*/react.preview.tsx",
        "/src/lib/*/*/react.preview.tsx",
        "/src/services/docs/components/react.preview.tsx",
        "/src/services/*/client/components/*/react.preview.tsx",
        "/packages/*/src/components/*/react.preview.tsx",
      ],
      { import: "Preview" },
    ),
  ).map(([path, load]) => {
    let loaded: ComponentType | undefined;
    let pending: Promise<ComponentType> | undefined;
    const preload = () =>
      (pending ??= load().then((Preview) => (loaded = Preview)));
    const Preview = () => {
      const Render = loaded ?? use(preload());
      return import.meta.env.DEV ? (
        <ReactPreviewDevTools>
          <Render />
        </ReactPreviewDevTools>
      ) : (
        <Render />
      );
    };
    return [path, { preload, Preview }];
  }),
);
const htmlPreviews: Partial<Record<string, () => Promise<HtmlPreviewModule>>> =
  import.meta.glob<HtmlPreviewModule>([
    "/src/components/*/html.preview.ts",
    "/src/lib/*/*/html.preview.ts",
    "/src/services/docs/components/html.preview.ts",
    "/src/services/*/client/components/*/html.preview.ts",
    "/packages/*/src/components/*/html.preview.ts",
  ]);
const usage = import.meta.glob<string>(
  [
    "/src/components/*/react.usage.tsx",
    "/src/components/*/html.usage.ts",
    "/src/lib/*/*/react.usage.tsx",
    "/src/lib/*/*/html.usage.ts",
    "/src/services/docs/components/*.usage.{ts,tsx}",
    "/src/services/*/client/components/*/*.usage.{ts,tsx}",
    "/packages/*/src/components/*/react.usage.tsx",
    "/packages/*/src/components/*/html.usage.ts",
  ],
  {
    eager: true,
    import: "default",
    query: "?raw",
  },
);

const packageComponentDirectory = (sourceFile: string) =>
  sourceFile.startsWith("packages/")
    ? `/${sourceFile.slice(0, sourceFile.lastIndexOf("/"))}`
    : undefined;

export const preloadPackagePreview = (sourceFile: string) =>
  reactPreviews
    .get(`${packageComponentDirectory(sourceFile)}/react.preview.tsx`)
    ?.preload();

export const getPackagePreview = (
  sourceFile: string,
): PreviewModule | undefined => {
  const directory = packageComponentDirectory(sourceFile);
  if (!directory) return;
  const ReactPreview = reactPreviews.get(
    `${directory}/react.preview.tsx`,
  )?.Preview;
  const reactUsage = usage[`${directory}/react.usage.tsx`];
  if (ReactPreview && reactUsage) return { ReactPreview, reactUsage };
};

const getReactPreview = (item: RegistryItem) => {
  const path = getRegistryRendererPath(item, "react");
  const directory = path?.slice(0, path.lastIndexOf("/"));
  return directory
    ? {
        module: reactPreviews.get(`/${directory}/react.preview.tsx`),
        usage: usage[`/${directory}/react.usage.tsx`],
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

  const path = getRegistryRendererPath(
    getHtmlInstallItem(item.name) ?? item,
    "html",
  );
  const html = path?.slice(0, path.lastIndexOf("/"));
  const load = html && htmlPreviews[`/${html}/html.preview.ts`];
  const htmlUsage = html && usage[`/${html}/html.usage.ts`];
  return {
    ReactPreview,
    reactUsage,
    html:
      load && htmlUsage
        ? {
            load,
            usage: htmlUsage,
            tableQuery: html === "src/components/data-table",
          }
        : undefined,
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

const docsRoute = getRouteApi("/docs/$");
const isTableQuery = Schema.is(DataTableQuerySchema);

const HtmlPlatformPreview = ({
  load,
  rendered,
  tableQuery,
}: {
  load: NonNullable<PreviewModule["html"]>["load"];
  rendered?: RenderedHtmlPreview | undefined;
  tableQuery: boolean;
}) => {
  const locale = getLocale();
  const search = docsRoute.useSearch();
  const navigate = docsRoute.useNavigate();
  const latest = useRef(search);
  const boundNode = useRef<EventTarget>(null);
  useLayoutEffect(() => {
    latest.current = search;
    boundNode.current?.dispatchEvent(
      new CustomEvent(tablePreviewQuery.state, { detail: search }),
    );
  }, [search]);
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
      const read = ({ target: node }: Event) => {
        boundNode.current = node;
        node?.dispatchEvent(
          new CustomEvent(tablePreviewQuery.state, { detail: latest.current }),
        );
      };
      const change = (event: Event) => {
        if (!(event instanceof CustomEvent) || !isTableQuery(event.detail))
          return;
        const query = event.detail;
        void navigate({
          search: (previous) => ({ ...previous, ...query }),
          replace: true,
          resetScroll: false,
        });
      };
      const detach = () => {
        target.removeEventListener(tablePreviewQuery.read, read);
        target.removeEventListener(tablePreviewQuery.change, change);
        boundNode.current = null;
      };
      if (tableQuery) {
        target.addEventListener(tablePreviewQuery.read, read);
        target.addEventListener(tablePreviewQuery.change, change);
      }
      try {
        const cleanup = await mountHtmlPreview(Preview, target, signal, state);
        return () => {
          if (tableQuery) detach();
          cleanup();
        };
      } catch (error) {
        if (tableQuery) detach();
        throw error;
      }
    },
    [load, navigate, tableQuery],
  );
  return (
    <HtmlPreview
      key={locale}
      mount={mount}
      rendered={rendered}
      labels={{
        loading: m.page_loading(),
        failed: m.support_preview_load_failed(),
      }}
    />
  );
};

export const RegistryPlatformPreview = ({
  preview: { ReactPreview, reactUsage, html },
  renderedHtml,
}: {
  preview: PreviewModule;
  renderedHtml?: RenderedHtmlPreview | undefined;
}) => {
  const { preference, select } = useRegistryTabPreference("platform");
  return (
    <ComponentExample
      platform={preference}
      onPlatformChange={select}
      labels={{
        platform: m.registry_docs_platform(),
        preview: m.registry_docs_preview(),
        usage: m.registry_docs_usage(),
      }}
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
                    tableQuery={html.tableQuery}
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
