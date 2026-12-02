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

const DualPlatformIcon = forwardRef<SVGSVGElement, LucideProps>(
  ({ className }, ref) => (
    <svg
      ref={ref}
      className={className}
      viewBox="0 0 52 24"
      width="35"
      height="16"
      data-platform-icon="dual"
      aria-hidden="true"
    >
      <title>{`${m.registry_docs_platform_react()} + ${m.registry_docs_platform_html()}`}</title>
      <Atom x={0} width={24} height={24} />
      <CodeXml x={28} width={24} height={24} />
    </svg>
  ),
);

export const registryPlatformIcons = {
  "platform-react": ReactPlatformIcon,
  "platform-html": HtmlPlatformIcon,
  "platform-react-html": DualPlatformIcon,
};

export const RegistryPlatformTabIcon = ({
  platform,
}: {
  platform: "react" | "html";
}) => {
  const Icon = platform === "react" ? ReactPlatformIcon : HtmlPlatformIcon;
  return <Icon className="size-4" />;
};
