import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRegistryTabPreference } from "@/hooks/use-registry-tab-preference";
import type { RegistryItem } from "@/lib/registry";
import { getRegistryInstallation } from "@/lib/registry-installation";
import { registryDocsSections } from "@/lib/registry-docs-sections";
import { m } from "@/paraglide/messages";
import { RegistryPlatformTabIcon } from "./registry-platform-icons";

export const NotificationsInstallation = ({ feature }: { feature: string }) => {
  const { preference, select } = useRegistryTabPreference("installation");
  const { id, title } = registryDocsSections.installation;
  return (
    <section className="mb-12 grid gap-4" aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold tracking-tight">
        {title()}
      </h2>
      <Tabs
        value={preference}
        onValueChange={(value) => {
          if (value === "package" || value === "command") select(value);
        }}
      >
        <TabsList variant="line" aria-label={title()}>
          <TabsTrigger value="package">
            {m.registry_docs_install_package()}
          </TabsTrigger>
          <TabsTrigger value="command">
            {m.registry_docs_install_command()}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="package" className="grid gap-3">
          <CodeBlock
            code={`@krak-stack/notifications/admin/${feature}/react`}
            language="text"
          />
          <CodeBlock
            code={'@import "@krak-stack/notifications/tailwind.css";'}
            language="css"
          />
        </TabsContent>
        <TabsContent value="command">
          <CodeBlock
            code="bun add @krak-stack/notifications @krak-stack/registry"
            language="bash"
          />
        </TabsContent>
      </Tabs>
    </section>
  );
};

export const RegistryInstallation = ({
  item,
  showPlatformSelector,
}: {
  item: RegistryItem;
  showPlatformSelector: boolean;
}) => {
  const { preference, select } = useRegistryTabPreference("installation");
  const { preference: platform, select: selectPlatform } =
    useRegistryTabPreference("platform");
  const { command, packagePath, workspaceOnly } = getRegistryInstallation(
    item,
    platform,
  );
  const { id, title } = registryDocsSections.installation;
  return (
    <section className="mb-12 grid gap-4" aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold tracking-tight">
        {title()}
      </h2>
      {showPlatformSelector && (
        <Tabs
          value={platform}
          onValueChange={(value) => {
            if (value === "react" || value === "html") selectPlatform(value);
          }}
        >
          <TabsList variant="line" aria-label={m.registry_docs_platform()}>
            <TabsTrigger value="react">
              <RegistryPlatformTabIcon platform="react" />
              {m.registry_docs_platform_react()}
            </TabsTrigger>
            <TabsTrigger value="html">
              <RegistryPlatformTabIcon platform="html" />
              {m.registry_docs_platform_html()}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      <Tabs
        value={preference}
        onValueChange={(value) => {
          if (value === "package" || value === "command") select(value);
        }}
        className="min-w-0"
      >
        <TabsList variant="line" aria-label={title()}>
          <TabsTrigger value="package">
            {m.registry_docs_install_package()}
          </TabsTrigger>
          <TabsTrigger value="command">
            {m.registry_docs_install_command()}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="package" className="grid gap-3">
          {packagePath ? (
            <>
              <CodeBlock code="bun add @krak-stack/registry" language="bash" />
              <CodeBlock code={packagePath} language="text" />
            </>
          ) : (
            <p className="text-muted-foreground text-sm">
              {m.registry_docs_install_source_only()}
            </p>
          )}
        </TabsContent>
        <TabsContent value="command" className="grid gap-3">
          <CodeBlock code={command} language="bash" />
          <p className="text-muted-foreground text-sm">
            <a
              className="underline underline-offset-4"
              href="/docs/developer-setup"
            >
              {m.registry_docs_install_configure()}
            </a>
          </p>
          {workspaceOnly && (
            <p className="text-muted-foreground text-sm">
              {m.registry_docs_install_workspace()}
            </p>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
};
