import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRegistryTabPreference } from "@/hooks/use-registry-tab-preference";
import type { RegistryItem } from "@/lib/registry";
import type { DocsPage } from "@/services/docs";
import { getRegistryInstallation } from "@/lib/registry-installation";
import { m } from "@/paraglide/messages";
import {
  ComponentInstallation,
  ComponentUsage,
} from "./registry-previews/component-example";
import { RegistryPlatformTabIcon } from "./registry-platform-icons";

const labels = () => ({
  installation: m.registry_docs_installation(),
  package: m.registry_docs_install_package(),
  command: m.registry_docs_install_command(),
});

export const ServiceInstallation = ({
  setup,
}: {
  setup: NonNullable<DocsPage["serviceSetup"]>;
}) => {
  const { preference, select } = useRegistryTabPreference("installation");
  return (
    <>
      <ComponentInstallation
        labels={labels()}
        tab={preference}
        onTabChange={select}
        packageContent={
          setup.packageCommand && (
            <CodeBlock code={setup.packageCommand} language="bash" />
          )
        }
        commandContent={
          setup.sourceCommands.length > 0
            ? setup.sourceCommands.map((code) => (
                <CodeBlock key={code} code={code} language="bash" />
              ))
            : undefined
        }
      />
      <ComponentUsage
        title={m.registry_docs_usage()}
        code={
          preference === "command" && setup.sourceUsage
            ? setup.sourceUsage
            : setup.usage
        }
        language={setup.language}
      />
    </>
  );
};

export const NotificationsInstallation = ({ feature }: { feature: string }) => {
  const { preference, select } = useRegistryTabPreference("installation");
  return (
    <ComponentInstallation
      labels={labels()}
      tab={preference}
      onTabChange={select}
      packageContent={
        <>
          <CodeBlock
            code={`@krak-stack/notifications/admin/${feature}/react`}
            language="text"
          />
          <CodeBlock
            code={'@import "@krak-stack/notifications/tailwind.css";'}
            language="css"
          />
        </>
      }
      commandContent={
        <CodeBlock
          code="bun add @krak-stack/notifications @krak-stack/registry"
          language="bash"
        />
      }
    />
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
  const { command, packageName, packagePath, workspaceOnly } =
    getRegistryInstallation(item, platform);
  return (
    <ComponentInstallation
      labels={labels()}
      tab={preference}
      onTabChange={select}
      platformSelector={
        showPlatformSelector && (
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
        )
      }
      packageContent={
        packagePath ? (
          <>
            <CodeBlock code={`bun add ${packageName}`} language="bash" />
            <CodeBlock code={packagePath} language="text" />
          </>
        ) : (
          <p className="text-muted-foreground text-sm">
            {m.registry_docs_install_source_only()}
          </p>
        )
      }
      commandContent={
        <>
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
        </>
      }
    />
  );
};
