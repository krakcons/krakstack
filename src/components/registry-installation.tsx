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
  };

export const RegistryInstallation = ({ item }: { item: RegistryItem }) => {
  const { preference, select } = useRegistryTabPreference("installation");
  const imports = packageImports[item.name];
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
              <CodeBlock code="bun add @krak-stack/registry" language="bash" />
              {item.name === "support-dialog" && (
                <CodeBlock
                  code={'@import "@krak-stack/registry/tailwind.css";'}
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
        </TabsContent>
      </Tabs>
    </section>
  );
};
