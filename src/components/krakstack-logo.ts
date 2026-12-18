import type { Html } from "effect/ui/html";
import {
  Activity,
  Bell,
  Blocks,
  ChartNoAxesColumn,
  FileCode2,
  FolderOpen,
  Users,
  Webhook,
  type IconNode,
} from "lucide";
import { createLucideIcon } from "@/lib/lucide-effect";
import { m } from "@/paraglide/messages";

export const krakstackProducts = {
  registry: {
    name: m.app_name,
    accent: "light-dark(#005bba, #64b7ff)",
    icon: Blocks,
  },
  auth: {
    name: m.brand_auth,
    accent: "light-dark(#6d36c8, #bc99ff)",
    icon: Users,
  },
  uptime: {
    name: m.brand_uptime,
    accent: "light-dark(#007551, #4be9ab)",
    icon: Activity,
  },
  template: {
    name: m.brand_template,
    accent: "light-dark(#b4440c, #ff9d5d)",
    icon: FileCode2,
  },
};

export const krakstackModules = [
  {
    href: "/docs/events",
    name: m.brand_analytics,
    accent: "light-dark(#8a5900, #ffcf66)",
    icon: ChartNoAxesColumn,
  },
  {
    href: "/docs/webhooks",
    name: m.brand_webhooks,
    accent: "light-dark(#b91e56, #ff8fb1)",
    icon: Webhook,
  },
  {
    href: "/docs/assets",
    name: m.brand_assets,
    accent: "light-dark(#0e7490, #67e8f9)",
    icon: FolderOpen,
  },
  {
    href: "/docs/notifications",
    name: m.brand_notifications,
    accent: "light-dark(#4338ca, #a5b4fc)",
    icon: Bell,
  },
];

export const KrakstackLogo = <Msg>(
  h: Html.H<Msg>,
  product?: { name: () => string; accent: string; icon: IconNode },
) =>
  h.span
    .class(
      "inline-flex items-center gap-[0.32em] align-middle font-sans leading-none font-bold tracking-[-0.045em] text-nowrap",
    )
    .children(
      product
        ? h.span
            .class("size-[1.1em] shrink-0")
            .style({ color: product.accent })
            .children(
              createLucideIcon(product.icon)(h, { className: "size-full" }),
            )
        : h.span
            .attr("aria-hidden", "true")
            .class("krakstack-mark size-[1.1em] shrink-0"),
      h.span
        .class("inline-flex items-center gap-[0.2em]")
        .children(
          h.span.children("KrakStack"),
          product &&
            h.span
              .class("translate-y-[0.07em] text-[0.85em]")
              .style({ color: product.accent })
              .children(product.name()),
        ),
    );
