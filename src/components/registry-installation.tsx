import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRegistryTabPreference } from "@/hooks/use-registry-tab-preference";
import type { RegistryItem } from "@/lib/registry";
import { registryDocsSections } from "@/lib/registry-docs-sections";
import { m } from "@/paraglide/messages";

const packageImports: Readonly<Record<string, readonly string[] | undefined>> =
  {
    "support-dialog": [
      'import { SupportDialog } from "@krak-stack/registry/support";',
    ],
    theme: ['import { theme } from "@krak-stack/registry/theme";'],
  };

export const RegistryInstallation = ({ item }: { item: RegistryItem }) => {
  const { preference, select } = useRegistryTabPreference("installation");
  const { preference: platform } = useRegistryTabPreference("platform");
  const native = item.name === "button" && platform === "native";
  const importPlatform = platform === "native" && !native ? "react" : platform;
  const nativeDependency = "@effect/ui-native@^4.2.0";
  const component =
    item.name === "button"
      ? "Button"
      : item.name === "dialog"
        ? "Dialog"
        : item.name === "field"
          ? "Field"
          : undefined;
  const imports = component
    ? [
        `import { ${component} } from "@krak-stack/registry/${item.name}/${importPlatform}";`,
      ]
    : packageImports[item.name];
  const styleName =
    item.name === "support-dialog" ? "support" : component && item.name;
  const { id, title } = registryDocsSections.installation;
  const workspaceOnly = item.dependencies?.some((dependency) =>
    dependency.endsWith("@workspace:*"),
  );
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
          {imports ? (
            <>
              <CodeBlock
                code={`bun add @krak-stack/registry${native ? ` ${nativeDependency}` : ""}`}
                language="bash"
              />
              {styleName && !native && (
                <CodeBlock
                  code={`@import "@krak-stack/registry/${styleName}/styles.css";`}
                  language="css"
                />
              )}
              {imports.map((code) => (
                <CodeBlock key={code} code={code} language="ts" />
              ))}
            </>
          ) : (
            <p className="text-muted-foreground text-sm">
              {m.registry_docs_install_source_only()}
            </p>
          )}
        </TabsContent>
        <TabsContent value="command" className="grid gap-3">
          {native ? (
            <p className="text-muted-foreground text-sm">
              {m.button_preview_native_package_only()}
            </p>
          ) : (
            <>
              <CodeBlock
                code={`bunx shadcn@latest add @krak-stack/${item.name}`}
                language="bash"
              />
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
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
};
