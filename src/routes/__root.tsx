import {
  HeadContent,
  Scripts,
  createRootRoute,
  stripSearchParams,
} from "@tanstack/react-router";
import { useAtomValue } from "@effect/atom-react";

import { ThemeProvider } from "@krak-stack/registry/theme-switcher/react";
import { KrakstackProvider } from "@krak-stack/registry/krakstack-provider/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { m } from "@/paraglide/messages";
import { getLocale, locales } from "@/paraglide/runtime";

import { ErrorComponent } from "@/components/ui/error-component";
import { telemetryRuntime } from "@/lib/browser-telemetry";
import { DEFAULT_PAGE_SIZE } from "@/lib/query";

// TanStack Start reads the stylesheet URL from the client build manifest.
import "../styles.css";

export const Route = createRootRoute({
  search: {
    middlewares: [
      stripSearchParams<{ page?: number; pageSize?: number }>({
        page: 0,
        pageSize: DEFAULT_PAGE_SIZE,
      }),
    ],
  },
  errorComponent: ErrorComponent,
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "KrakStack",
      },
      {
        name: "description",
        content: m.home_description(),
      },
    ],
    links: [
      {
        rel: "preload",
        href: "/brand/geist-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "icon",
        href: "/favicon.svg",
        type: "image/svg+xml",
      },
      {
        rel: "manifest",
        href: "/manifest.json",
      },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  useAtomValue(telemetryRuntime);

  return (
    <html lang={getLocale()} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <KrakstackProvider locale={getLocale()} locales={locales}>
          <ThemeProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </ThemeProvider>
        </KrakstackProvider>

        <Scripts />
      </body>
    </html>
  );
}
