import { Atom, CodeXml, type LucideProps } from "lucide-react";
import { forwardRef } from "react";
import { m } from "@/paraglide/messages";

const ReactPlatformIcon = forwardRef<SVGSVGElement, LucideProps>(
  (props, ref) => (
    <Atom {...props} ref={ref} data-platform-icon="react" aria-hidden="true">
      <title>{m.registry_docs_platform_react()}</title>
    </Atom>
  ),
);

const HtmlPlatformIcon = forwardRef<SVGSVGElement, LucideProps>(
  (props, ref) => (
    <CodeXml {...props} ref={ref} data-platform-icon="html" aria-hidden="true">
      <title>{m.registry_docs_platform_html()}</title>
    </CodeXml>
  ),
);

export const registryPlatformIcons = {
  "platform-react": ReactPlatformIcon,
  "platform-html": HtmlPlatformIcon,
};

export const RegistryPlatformTabIcon = ({
  platform,
}: {
  platform: "react" | "html";
}) => {
  const Icon = platform === "react" ? ReactPlatformIcon : HtmlPlatformIcon;
  return <Icon className="size-4" />;
};
