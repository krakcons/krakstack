import {
  HomeComponentPreviews,
  shuffleGalleryTints,
} from "@/components/home-component-previews";
import { KrakstackLogo, krakstackProducts } from "@/components/krakstack-logo";
import { RegistryCommandMenu } from "@/components/registry-command-menu";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { krakstackRepositories } from "@/lib/krakstack-repositories";
import { m } from "@/paraglide/messages";
import { getLocale, setLocale } from "@/paraglide/runtime";
import { LocaleSwitcher } from "@krak-stack/registry/locale-switcher/react";
import { createSeo } from "@krak-stack/registry/seo";
import {
  ThemeSwitcher,
  useTheme,
} from "@krak-stack/registry/theme-switcher/react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Blocks, Menu } from "lucide-react";

const githubHref = "https://github.com/krakcons/krakstack";
const siteSeo = createSeo({
  origin: "https://krakstack.net",
  locales: ["en", "fr"],
  siteName: "KrakStack",
  sameAs: [githubHref],
});

export const Route = createFileRoute("/")({
  loader: shuffleGalleryTints,
  head: () =>
    siteSeo({
      title: `${m.home_title()} | KrakStack`,
      description: m.home_description(),
      locale: getLocale(),
    }),
  component: Home,
});

type ProductDestination = { id: keyof typeof krakstackProducts } & (
  { slug: string } | { href: string }
);

const productDestinations: readonly ProductDestination[] = [
  { id: "registry", slug: "" },
  ...krakstackRepositories.map(({ product, href }) => ({ id: product, href })),
];

const productLink = (destination: ProductDestination) =>
  "slug" in destination ? (
    <Link to="/docs/$" params={{ _splat: destination.slug }} />
  ) : (
    <a href={destination.href} target="_blank" rel="noreferrer" />
  );

function Home() {
  const galleryTints = Route.useLoaderData();
  const { theme, setTheme } = useTheme();

  return (
    <>
      <header className="bg-background sticky top-0 z-30 border-b">
        <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex min-w-0 items-center text-lg sm:text-xl">
            <KrakstackLogo
              product={krakstackProducts.registry}
              productLabelClassName="max-[375px]:sr-only"
            />
          </Link>
          <DesktopHeaderMenu />
          <div className="ml-auto flex shrink-0 items-center gap-1.5 text-sm sm:gap-2">
            <a
              className="text-muted-foreground hover:text-foreground hidden px-2 md:inline-flex"
              href={githubHref}
              target="_blank"
              rel="noreferrer"
            >
              {m.home_view_github()}
            </a>
            <RegistryCommandMenu className="sm:!size-9 sm:!justify-center sm:!px-0 lg:!h-9 lg:!w-56 lg:!justify-start lg:!gap-2.5 lg:!px-2.5 sm:[&>kbd]:!hidden lg:[&>kbd]:!inline-flex sm:[&>span]:!hidden lg:[&>span]:!block" />
            <MobileHeaderMenu />
            <ThemeSwitcher value={theme} onChange={setTheme} />
            <LocaleSwitcher
              onLocaleChange={(locale) => {
                if (locale === "en" || locale === "fr") void setLocale(locale);
              }}
            />
          </div>
        </div>
      </header>

      <main className="px-3 pb-4 sm:px-6 sm:pb-8 lg:px-8">
        <section className="py-9 sm:py-11 md:text-center">
          <p className="text-muted-foreground mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-wide uppercase">
            <Blocks className="size-3.5" aria-hidden="true" />
            {m.home_eyebrow()}
          </p>
          <h1 className="mx-auto max-w-4xl text-[clamp(2.3rem,5vw,3.75rem)] leading-[1.02] font-bold tracking-[-0.055em] text-balance">
            {m.home_title()}
          </h1>
          <p className="text-muted-foreground mt-4 max-w-xl text-base leading-relaxed sm:text-lg md:mx-auto">
            {m.home_description()}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 md:justify-center">
            <Link
              className={buttonVariants({ size: "lg" })}
              to="/docs/$"
              params={{ _splat: "" }}
            >
              {m.home_browse_registry()}
              <ArrowRight aria-hidden="true" />
            </Link>
            <a
              href="#component-previews"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              {m.home_gallery_action()}
            </a>
          </div>
        </section>

        <HomeComponentPreviews tints={galleryTints} />
      </main>
    </>
  );
}

function DesktopHeaderMenu() {
  return (
    <NavigationMenu
      className="hidden md:flex"
      aria-label={m.home_primary_navigation()}
    >
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger className="md:max-lg:px-2">
            {m.home_nav_products()}
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[34rem] grid-cols-2 gap-2">
              {productDestinations.map((destination) => (
                <li key={destination.id}>
                  <NavigationMenuLink
                    render={productLink(destination)}
                    closeOnClick
                    className="bg-muted/35 hover:bg-muted flex min-h-11 items-center rounded-lg px-3 py-1.5 text-lg"
                  >
                    <KrakstackLogo
                      product={krakstackProducts[destination.id]}
                    />
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink
            href="#component-previews"
            className={navigationMenuTriggerStyle({
              className: "md:max-lg:px-2",
            })}
          >
            {m.home_nav_previews()}
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink
            render={<Link to="/docs/$" params={{ _splat: "" }} />}
            className={navigationMenuTriggerStyle({
              className: "md:max-lg:px-2",
            })}
          >
            {m.home_nav_docs()}
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

function MobileHeaderMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="icon" className="md:hidden">
            <Menu aria-hidden="true" />
            <span className="sr-only">{m.home_menu()}</span>
          </Button>
        }
      />
      <DropdownMenuContent className="w-56" align="end" sideOffset={8}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>{m.home_nav_products()}</DropdownMenuLabel>
          {productDestinations.map((destination) => (
            <DropdownMenuItem
              key={destination.id}
              render={productLink(destination)}
              className="min-h-10"
            >
              <KrakstackLogo product={krakstackProducts[destination.id]} />
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={<a href="#component-previews">{m.home_nav_previews()}</a>}
        />
        <DropdownMenuItem
          render={
            <Link to="/docs/$" params={{ _splat: "" }}>
              {m.home_nav_docs()}
            </Link>
          }
        />
        <DropdownMenuItem
          render={
            <a href={githubHref} target="_blank" rel="noreferrer">
              {m.home_view_github()}
            </a>
          }
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
