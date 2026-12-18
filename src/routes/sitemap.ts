import type { Docs } from "@/services/docs";
import { Effect } from "effect";
import { HttpServerResponse } from "effect/http";

const origin = "https://krakstack.net";
const locales = ["en", "fr"] as const;

const escapeXml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const sitemap = (docs: Docs["Service"]) =>
  Effect.gen(function* () {
    const navigation = yield* Effect.all({
      en: docs.navigation("en"),
      fr: docs.navigation("fr"),
    });
    const paths = new Set([
      "/",
      ...Object.values(navigation)
        .flat()
        .map((page) => page.path),
    ]);
    const urls = [...paths].flatMap((path) =>
      locales
        .filter(
          (locale) =>
            path === "/" ||
            navigation[locale].some((page) => page.path === path),
        )
        .map((locale) => {
          const localizedPath = path === "/" ? "/" : path;
          const location = `${origin}/${locale}${localizedPath}`;
          return `  <url>
    <loc>${escapeXml(location)}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(`${origin}/en${localizedPath}`)}" />
    <xhtml:link rel="alternate" hreflang="fr" href="${escapeXml(`${origin}/fr${localizedPath}`)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${origin}/en${localizedPath}`)}" />
  </url>`;
        }),
    );

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>`;
    return HttpServerResponse.text(xml, {
      contentType: "application/xml; charset=utf-8",
      headers: { "cache-control": "public, max-age=3600" },
    });
  });
