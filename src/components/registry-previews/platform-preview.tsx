import { createClientOnlyFn, createIsomorphicFn } from "@tanstack/react-start";
import { getRouteApi } from "@tanstack/react-router";
import { Schema } from "effect";
import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";
import {
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  type ComponentType,
} from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import type { DocsItemExamples } from "@/services/docs/schema";
import {
  PlatformPreview,
  type RenderedHtmlPreview,
} from "@/services/docs/components/react/platform-preview";
import { ReactPreviewDevTools } from "./react-preview-devtools";
import { tablePreviewQuery } from "@/components/data-table/query.preview";
import { DataTableQuerySchema } from "@/components/data-table/schema";

type PreviewModule = {
  react?: { preload: () => Promise<ComponentType>; Preview: ComponentType };
  html?: {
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
        "/src/components/*/react/preview.tsx",
        "/src/lib/*/*/react/preview.tsx",
        "/src/services/docs/components/react/preview.tsx",
        "/src/services/*/client/components/*/react/preview.tsx",
        "/packages/*/src/components/*/react/preview.tsx",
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
    "/src/components/*/html/preview.ts",
    "/src/lib/*/*/html/preview.ts",
    "/src/services/docs/components/html/preview.ts",
    "/src/services/*/client/components/*/html/preview.ts",
    "/packages/*/src/components/*/html/preview.ts",
  ]);

export const getPlatformPreview = (
  examples: typeof DocsItemExamples.Type | undefined,
): PreviewModule | undefined => {
  const previewPath = (platform: string) =>
    examples?.platforms.find(({ value }) => value === platform)?.previewFile;
  const reactPath = previewPath("react");
  const htmlPath = previewPath("html");
  const react = reactPath ? reactPreviews.get(`/${reactPath}`) : undefined;
  const load = htmlPath ? htmlPreviews[`/${htmlPath}`] : undefined;
  if (!react && !load) return;
  return {
    ...(react && { react }),
    ...(load && {
      html: {
        load,
        tableQuery: htmlPath === "src/components/data-table/html/preview.ts",
      },
    }),
  };
};

const loadHost = createClientOnlyFn(() => import("./html-preview.client"));

export const getRenderedHtmlPreview = createIsomorphicFn()
  .server(async ({ load }: NonNullable<PreviewModule["html"]>) => {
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
    <PlatformPreview
      platform="html"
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

export const renderRegistryPreview = (
  { react, html }: PreviewModule,
  platform: string,
  renderedHtml?: RenderedHtmlPreview,
) => {
  const htmlPreview = platform === "html" ? html : undefined;
  const ReactPreview = platform === "react" ? react?.Preview : undefined;
  if (htmlPreview)
    return (
      <HtmlPlatformPreview
        load={htmlPreview.load}
        tableQuery={htmlPreview.tableQuery}
        rendered={renderedHtml}
      />
    );
  return ReactPreview ? (
    <PlatformPreview platform="react">
      <ReactPreview />
    </PlatformPreview>
  ) : null;
};
