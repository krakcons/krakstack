import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { KrakstackLogo, krakstackProducts } from "@/components/krakstack-logo";
import { m } from "@/paraglide/messages";

const surfaces = [
  {
    label: m.brand_light,
    className: "bg-[#f8fafc] text-[#111827] scheme-light",
  },
  {
    label: m.brand_dark,
    className: "bg-[#10131c] text-[#f8fafc] scheme-dark",
  },
];

const githubArtwork = [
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

const githubDownloads = [
  { label: m.brand_github_logo, path: "/brand/krakstack.svg" },
  { label: m.brand_github_readme, path: "/brand/github/README.md" },
  { label: m.brand_github_guide, path: "/brand/github/guide.md" },
];

const BrandPage = () => (
  <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-8">
    <header className="flex items-center justify-between gap-4 border-b py-5">
      <span className="text-muted-foreground font-mono text-xs font-semibold tracking-[0.14em] uppercase">
        {m.brand_preview()}
      </span>
      <Link
        to="/"
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {m.brand_back_home()}
      </Link>
    </header>
    <main>
      <div className="max-w-2xl py-12 sm:py-16">
        <h1 className="text-4xl leading-none font-bold tracking-[-0.055em] sm:text-6xl">
          {m.brand_title()}
        </h1>
        <p className="text-muted-foreground mt-4 max-w-xl leading-relaxed sm:text-lg">
          {m.brand_description()}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {surfaces.map(({ label, className }) => (
          <article
            key={label()}
            className={`overflow-hidden rounded-2xl border ${className}`}
          >
            <div className="p-5 sm:p-8">
              <h2 className="text-sm font-semibold">{label()}</h2>
              <div className="pt-6 pb-2 text-4xl lg:text-5xl">
                <KrakstackLogo />
              </div>
            </div>
            <ul className="grid border-t border-current/15 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              {Object.entries(krakstackProducts).map(([id, product]) => (
                <li
                  key={id}
                  className="flex min-h-16 items-center px-5 text-lg sm:px-8"
                >
                  <KrakstackLogo product={product} />
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <section className="mt-12 sm:mt-16" aria-labelledby="github-brand-title">
        <h2
          id="github-brand-title"
          className="text-3xl font-bold tracking-tight"
        >
          {m.brand_github_title()}
        </h2>
        <p className="text-muted-foreground mt-2">
          {m.brand_github_description()}
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-[2fr_1fr]">
          {githubArtwork.map(({ label, path, width, height }) => (
            <figure key={path} className="overflow-hidden rounded-2xl border">
              <img
                src={`${path}.png`}
                alt=""
                width={width}
                height={height}
                className="h-auto w-full"
              />
              <figcaption className="flex flex-wrap items-center justify-between gap-3 p-4">
                <span className="font-semibold">{label()}</span>
                <div className="flex gap-4 text-sm">
                  {(["png", "svg"] as const).map((extension) => {
                    const format = extension.toUpperCase();
                    return (
                      <a
                        key={extension}
                        href={`${path}.${extension}`}
                        download
                        aria-label={m.brand_download_artwork({
                          asset: label(),
                          format,
                        })}
                        className="underline underline-offset-4"
                      >
                        {format}
                      </a>
                    );
                  })}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {githubDownloads.map(({ label, path }) => (
            <li key={path}>
              <a href={path} download className="underline underline-offset-4">
                {label()}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  </div>
);

export const Route = createFileRoute("/brand")({
  head: () => ({ meta: [{ title: `${m.brand_preview()} | KrakStack` }] }),
  component: BrandPage,
});
