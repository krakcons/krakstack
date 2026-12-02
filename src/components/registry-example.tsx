import type { ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRegistryTabPreference } from "@/hooks/use-registry-tab-preference";
import { registryDocsSections } from "@/lib/registry-docs-sections";
import type { RegistryTabPreferences } from "@/lib/registry-tab-preferences";
import { m } from "@/paraglide/messages";

/** Site-only example chrome. Not part of the distributed docs registry item. */
export const RegistryExample = ({
  children,
  source,
}: {
  children: ReactNode;
  source?: string | null;
}) => (
  <Tabs
    id={registryDocsSections.preview.id}
    defaultValue="preview"
    className="registry-example scroll-mt-24"
  >
    <TabsList variant="line" aria-label={m.registry_docs_example()}>
      <TabsTrigger value="preview">{m.registry_docs_preview()}</TabsTrigger>
      {source ? (
        <TabsTrigger value="code">{m.registry_docs_code()}</TabsTrigger>
      ) : null}
    </TabsList>
    <TabsContent
      value="preview"
      keepMounted
      className="registry-example-preview bg-background rounded-lg border p-5 sm:p-8"
    >
      {children}
    </TabsContent>
    {source ? (
      <TabsContent
        value="code"
        className="max-h-[36rem] overflow-auto rounded-lg"
      >
        <CodeBlock code={source} language="tsx" />
      </TabsContent>
    ) : null}
  </Tabs>
);

export const PlatformExample = ({
  platforms,
}: {
  platforms: ReadonlyArray<{
    id: RegistryTabPreferences["platform"];
    label: string;
    preview: ReactNode;
    usage: string;
    language: "ts" | "tsx";
  }>;
}) => {
  const { preference, select } = useRegistryTabPreference("platform");
  const selected =
    platforms.find(({ id }) => id === preference) ?? platforms[0];
  const { preview, usage } = registryDocsSections;

  return (
    <div className="registry-example grid min-w-0 gap-8 sm:gap-10">
      <section
        id={preview.id}
        className="min-w-0 scroll-mt-24"
        aria-labelledby={`${preview.id}-heading`}
      >
        <Tabs
          className="gap-3"
          value={selected?.id}
          onValueChange={(value) => {
            const next = platforms.find(({ id }) => id === value);
            if (next) select(next.id);
          }}
        >
          <TabsList
            variant="line"
            className="border-border mb-3 w-full justify-start border-b sm:mb-5"
            aria-label={m.registry_docs_platform()}
          >
            {platforms.map(({ id, label }) => (
              <TabsTrigger key={id} value={id} className="flex-none">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          <h2
            id={`${preview.id}-heading`}
            className="text-xl font-semibold tracking-tight"
          >
            {preview.title()}
          </h2>
          {platforms.map(({ id, preview }) => (
            <TabsContent
              key={id}
              value={id}
              className="registry-example-preview bg-background rounded-lg border p-5 sm:p-8"
            >
              {preview}
            </TabsContent>
          ))}
        </Tabs>
      </section>
      <section className="grid min-w-0 gap-3">
        <h2 id={usage.id} className="text-xl font-semibold tracking-tight">
          {usage.title()}
        </h2>
        {selected && (
          <CodeBlock code={selected.usage} language={selected.language} />
        )}
      </section>
    </div>
  );
};
