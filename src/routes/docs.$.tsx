import { createFileRoute, redirect } from "@tanstack/react-router";
import { SiteDocs, loadSiteDocs } from "@/components/site-docs";
import { krakstackTemplateHref } from "@/lib/krakstack-repositories";
import { QueryStandard } from "@/lib/query";
import { m } from "@/paraglide/messages";
import { localizeHref } from "@/paraglide/runtime";

export const Route = createFileRoute("/docs/$")({
  validateSearch: QueryStandard,
  loader: ({ params }) => {
    if (params._splat === "sites/template") {
      throw redirect({ href: krakstackTemplateHref, statusCode: 301 });
    }
    return loadSiteDocs(params._splat);
  },
  headers: ({ loaderData }) =>
    loaderData?.tabPreferences
      ? { "Cache-Control": "private, no-store" }
      : undefined,
  head: ({ loaderData }) => {
    const page = loaderData?.page;
    if (!page) return {};
    return {
      meta: [
        { title: `${page.title} | KrakStack` },
        { name: "description", content: page.description },
      ],
      links: [
        {
          rel: "canonical",
          href: `https://krakstack.net${localizeHref(page.path, { locale: page.locale })}`,
        },
      ],
    };
  },
  component: () => {
    const { _splat: slug } = Route.useParams();
    return <SiteDocs slug={slug} />;
  },
  notFoundComponent: () => (
    <main className="mx-auto max-w-4xl p-8">
      <h1>{m.docs_not_found()}</h1>
    </main>
  ),
});
