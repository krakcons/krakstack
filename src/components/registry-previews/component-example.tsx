import type { ReactNode } from "react";
import { Atom, CodeXml } from "lucide-react";
import { CodeBlock } from "../ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

export type ComponentPlatform = "react" | "html";
export type InstallationTab = "package" | "command";

export const ComponentInstallation = ({
  labels,
  packageContent,
  commandContent,
  platformSelector,
  tab,
  onTabChange,
}: {
  labels: { installation: string; package: string; command: string };
  packageContent?: ReactNode;
  commandContent?: ReactNode;
  platformSelector?: ReactNode;
  tab?: InstallationTab;
  onTabChange?: (tab: InstallationTab) => void;
}) => (
  <section
    className="my-12 grid min-w-0 scroll-mt-24 gap-4"
    aria-labelledby="installation"
  >
    <h2 id="installation" className="text-xl font-semibold tracking-tight">
      {labels.installation}
    </h2>
    {platformSelector}
    {packageContent && commandContent ? (
      <Tabs
        className="min-w-0"
        {...(tab === undefined ? { defaultValue: "package" } : { value: tab })}
        onValueChange={(value) => {
          if (value === "package" || value === "command") onTabChange?.(value);
        }}
      >
        <TabsList variant="line" aria-label={labels.installation}>
          <TabsTrigger value="package">{labels.package}</TabsTrigger>
          <TabsTrigger value="command">{labels.command}</TabsTrigger>
        </TabsList>
        <TabsContent value="package" className="grid gap-3">
          {packageContent}
        </TabsContent>
        <TabsContent value="command" className="grid gap-3">
          {commandContent}
        </TabsContent>
      </Tabs>
    ) : (
      (packageContent ?? commandContent)
    )}
  </section>
);

export const ComponentUsage = ({
  title,
  code,
  language,
}: {
  title: string;
  code: string;
  language: "ts" | "tsx";
}) => (
  <section className="grid min-w-0 gap-3">
    <h2 id="usage" className="text-xl font-semibold tracking-tight">
      {title}
    </h2>
    <CodeBlock code={code} language={language} />
  </section>
);

export const ComponentExample = ({
  platforms,
  platform,
  onPlatformChange,
  labels,
}: {
  platforms: ReadonlyArray<{
    id: ComponentPlatform;
    label: string;
    preview: ReactNode;
    usage?: string;
    language?: "ts" | "tsx";
  }>;
  platform: ComponentPlatform;
  onPlatformChange: (platform: ComponentPlatform) => void;
  labels: { platform: string; preview: string; usage: string };
}) => {
  const selected = platforms.find(({ id }) => id === platform) ?? platforms[0];
  return (
    <div className="registry-example grid min-w-0 gap-8 sm:gap-10">
      <section
        id="preview"
        className="min-w-0 scroll-mt-24"
        aria-labelledby="preview-heading"
      >
        <Tabs
          className="gap-3"
          value={selected?.id}
          onValueChange={(value) => {
            const next = platforms.find(({ id }) => id === value);
            if (next) onPlatformChange(next.id);
          }}
        >
          <TabsList
            variant="line"
            className="border-border mb-3 w-full justify-start border-b sm:mb-5"
            aria-label={labels.platform}
          >
            {platforms.map(({ id, label }) => {
              const Icon = id === "react" ? Atom : CodeXml;
              return (
                <TabsTrigger key={id} value={id} className="flex-none">
                  <Icon
                    className="size-4"
                    aria-hidden="true"
                    data-platform-icon={id}
                  />
                  {label}
                </TabsTrigger>
              );
            })}
          </TabsList>
          <h2
            id="preview-heading"
            className="text-xl font-semibold tracking-tight"
          >
            {labels.preview}
          </h2>
          {platforms.map(({ id, label, preview }) => (
            <TabsContent
              key={id}
              value={id}
              aria-label={label}
              className="registry-example-preview bg-background rounded-lg border p-5 sm:p-8"
            >
              {preview}
            </TabsContent>
          ))}
        </Tabs>
      </section>
      {selected?.usage && selected.language && (
        <ComponentUsage
          title={labels.usage}
          code={selected.usage}
          language={selected.language}
        />
      )}
    </div>
  );
};
