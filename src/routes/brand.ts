import { Schema } from "effect";
import { Head } from "effect/ui";
import { Html } from "effect/ui/html";
import {
  KrakstackLogo,
  krakstackModules,
  krakstackProducts,
} from "@/components/krakstack-logo";
import { ChevronLeft } from "@/lib/lucide-effect";
import { m } from "@/paraglide/messages";
import { localizeHref } from "@/paraglide/runtime";
import { DocsLocale } from "@/services/docs/schema";

const surfaces = [
  {
    label: m.brand_light,
    className: "bg-[#f8fafc] text-[#111827] scheme-light",
  },
  { label: m.brand_dark, className: "bg-[#10131c] text-[#f8fafc] scheme-dark" },
];
const artwork = [
  {
    label: m.brand_github_banner,
    path: "/brand/github/krakstack-banner",
    width: 1280,
    height: 640,
  },
  {
    label: m.brand_github_avatar,
    path: "/brand/github/krakstack-avatar",
    width: 512,
    height: 512,
  },
];
const downloads = [
  { label: m.brand_github_logo, path: "/brand/krakstack.svg" },
  { label: m.brand_github_readme, path: "/brand/github/README.md" },
  { label: m.brand_github_guide, path: "/brand/github/guide.md" },
];

export const Brand = Html.component({
  name: "Brand",
  props: Schema.Struct({ locale: DocsLocale }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  head: () => [Head.title(`${m.brand_preview()} | KrakStack`)],
  view: (h) =>
    h.div.class("mx-auto max-w-6xl px-4 pb-20 sm:px-8").children(
      h.header
        .class("flex items-center justify-between gap-4 border-b py-5")
        .children(
          h.span
            .class(
              "text-muted-foreground font-mono text-xs font-semibold tracking-[0.14em] uppercase",
            )
            .children(m.brand_preview()),
          h.a
            .attr("href", localizeHref("/", { locale: h.props.locale }))
            .class(
              "text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm",
            )
            .children(ChevronLeft(h, { size: 16 }), m.brand_back_home()),
        ),
      h.main.children(
        h.div
          .class("max-w-2xl py-12 sm:py-16")
          .children(
            h.h1
              .class(
                "text-4xl leading-none font-bold tracking-[-0.055em] sm:text-6xl",
              )
              .children(m.brand_title()),
            h.p
              .class(
                "text-muted-foreground mt-4 max-w-xl leading-relaxed sm:text-lg",
              )
              .children(m.brand_description()),
          ),
        h.div.class("grid gap-4 md:grid-cols-2").children(
          surfaces.map(({ label, className }) =>
            h.article
              .key(className)
              .class("overflow-hidden rounded-2xl border", className)
              .children(
                h.div
                  .class("p-5 sm:p-8")
                  .children(
                    h.h2.class("text-sm font-semibold").children(label()),
                    h.div
                      .class("pt-6 pb-2 text-4xl lg:text-5xl")
                      .children(KrakstackLogo(h)),
                  ),
                h.ul
                  .class(
                    "grid border-t border-current/15 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2",
                  )
                  .children(
                    Object.entries(krakstackProducts).map(([id, product]) =>
                      h.li
                        .key(id)
                        .class(
                          "flex min-h-16 items-center px-5 text-lg sm:px-8",
                        )
                        .children(KrakstackLogo(h, product)),
                    ),
                  ),
                h.div
                  .class("border-t border-current/15 pt-4")
                  .children(
                    h.h3
                      .class("px-5 text-sm font-semibold sm:px-8")
                      .children(m.docs_section_modules()),
                    h.ul
                      .class(
                        "grid sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2",
                      )
                      .children(
                        krakstackModules.map((module) =>
                          h.li
                            .key(module.href)
                            .class(
                              "flex min-h-16 items-center px-5 text-lg sm:px-8",
                            )
                            .children(KrakstackLogo(h, module)),
                        ),
                      ),
                  ),
              ),
          ),
        ),
        h.section
          .attr("aria-labelledby", "github-brand-title")
          .class("mt-12 sm:mt-16")
          .children(
            h.h2
              .id("github-brand-title")
              .class("text-3xl font-bold tracking-tight")
              .children(m.brand_github_title()),
            h.p
              .class("text-muted-foreground mt-2")
              .children(m.brand_github_description()),
            h.div.class("mt-5 grid gap-4 md:grid-cols-[2fr_1fr]").children(
              artwork.map(({ label, path, width, height }) =>
                h.figure
                  .key(path)
                  .class("overflow-hidden rounded-2xl border")
                  .children(
                    h.img
                      .attrs({
                        src: `${path}.png`,
                        alt: "",
                        width: String(width),
                        height: String(height),
                      })
                      .class("h-auto w-full"),
                    h.figcaption
                      .class(
                        "flex flex-wrap items-center justify-between gap-3 p-4",
                      )
                      .children(
                        h.span.class("font-semibold").children(label()),
                        h.div.class("flex gap-4 text-sm").children(
                          ["png", "svg"].map((extension) => {
                            const format = extension.toUpperCase();
                            return h.a
                              .key(extension)
                              .attrs({
                                href: `${path}.${extension}`,
                                download: "",
                                "aria-label": m.brand_download_artwork({
                                  asset: label(),
                                  format,
                                }),
                              })
                              .class("underline underline-offset-4")
                              .children(format);
                          }),
                        ),
                      ),
                  ),
              ),
            ),
            h.ul
              .class("mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm")
              .children(
                downloads.map(({ label, path }) =>
                  h.li
                    .key(path)
                    .children(
                      h.a
                        .attrs({ href: path, download: "" })
                        .class("underline underline-offset-4")
                        .children(label()),
                    ),
                ),
              ),
          ),
      ),
    ),
});
