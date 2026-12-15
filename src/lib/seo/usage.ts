import { createSeo } from "@/lib/seo";

const siteSeo = createSeo({
  origin: "https://example.com",
  locales: ["en", "fr"],
  siteName: "Example",
});

export const head = siteSeo({
  title: "Introduction",
  description: "Learn the core concepts.",
  path: "/docs/introduction",
  locale: "en",
  type: "article",
});
