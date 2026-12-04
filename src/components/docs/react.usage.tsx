import { DocsArticle, DocsLayout } from "@krak-stack/registry/docs/react";

export const Documentation = () => (
  <DocsLayout
    locale="en"
    currentPath="/docs"
    brand={{ href: "/", label: "Example", subtitle: "Documentation" }}
    groups={[
      {
        label: "Getting started",
        items: [{ href: "/docs", label: "Introduction", exact: true }],
      },
    ]}
    searchLabel="Search documentation"
    skipLabel="Skip to content"
  >
    <DocsArticle title="Introduction" headings={[]} tocLabel="On this page">
      <p>Welcome to the documentation.</p>
    </DocsArticle>
  </DocsLayout>
);
