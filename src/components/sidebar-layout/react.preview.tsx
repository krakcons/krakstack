import { Badge } from "@/components/ui/badge";
import { m } from "@/paraglide/messages";
import { SidebarPageHeader } from "./react";

export const Preview = () => (
  <SidebarPageHeader
    title={m.krakstack_packages_heading()}
    description={m.home_capability_install_description()}
    actions={<Badge variant="outline">{m.registry_new()}</Badge>}
  />
);
