import type { Html } from "effect/ui/html";
import { DocsArticle, DocsLayout } from "@krak-stack/registry/docs/html";
import { Blocks } from "@krak-stack/registry/lucide-effect";

export const documentation = <Msg>(
  h: Html.H<Msg>,
  navigate: (href: string) => Msg,
) =>
  DocsLayout(h, {
    props: {
      locale: "en",
      currentPath: "/docs",
      brand: { href: "/", label: "Example", subtitle: "Documentation" },
      searchLabel: "Search documentation",
      skipLabel: "Skip to content",
      groups: [
        {
          label: "Getting started",
          items: [{ href: "/docs", label: "Introduction", exact: true }],
        },
      ],
    },
    onEmit: { Selected: ({ href }) => navigate(href) },
    slots: {
      brandIcon: Blocks(h, { size: 16 }),
      content: DocsArticle(h, {
        props: {
          title: "Introduction",
          headings: [],
          tocLabel: "On this page",
        },
        slots: { body: h.p.children("Welcome to the documentation.") },
      }),
    },
  });
