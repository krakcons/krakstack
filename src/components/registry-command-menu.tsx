import { useNavigate } from "@tanstack/react-router";
import { FileCode2 } from "lucide-react";

import {
  SearchMenu,
  type SearchMenuGroup,
} from "@krak-stack/registry/search-menu/react";
import { krakstackTemplateHref } from "@/lib/krakstack-repositories";
import { getRegistryDocsSlug, getRegistryGroup, registryItems } from "@/lib/registry";
import { cn } from "@/lib/utils";
import { m } from "@/paraglide/messages";

const registryGroupsByHeading = new Map<string, typeof registryItems>();

for (const item of registryItems) {
  const group = getRegistryGroup(item);
  registryGroupsByHeading.set(group, [
    ...(registryGroupsByHeading.get(group) ?? []),
    item,
  ]);
}

export function RegistryCommandMenu({ className }: { className?: string }) {
  const navigate = useNavigate();
  const groups: SearchMenuGroup[] = [
    {
      heading: m.krakstack_repositories_heading(),
      items: [
        {
          id: "krakstack-template",
          label: m.krakstack_site_template_title(),
          description: m.krakstack_site_template_description(),
          keywords: ["template", "starter", "demo", "template.krakstack.net"],
          icon: <FileCode2 className="size-4" />,
          onSelect: () => window.location.assign(krakstackTemplateHref),
        },
      ],
    },
    ...Array.from(registryGroupsByHeading).map(([heading, items]) => ({
      heading,
      items: items.map((item) => {
        return {
          id: item.name,
          label: item.title ?? item.name,
          description: item.description,
          keywords: [item.name],
          onSelect: () =>
            navigate({
              to: "/docs/$",
              params: { _splat: getRegistryDocsSlug(item.name) },
            }),
        };
      }),
    })),
  ];

  return (
    <SearchMenu
      className={cn(className)}
      groups={groups}
      title={m.registry_search_title()}
      description={m.registry_search_description()}
      placeholder={m.registry_search_placeholder()}
      inputPlaceholder={m.registry_search_input_placeholder()}
      emptyMessage={m.registry_search_empty()}
    />
  );
}
