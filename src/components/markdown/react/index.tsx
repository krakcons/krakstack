import type { ReactNode } from "react";

import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { markdownClass, markdownTabListClass } from "../classes";
import { markdownDefaultTab, markdownSegments } from "../index";
import type {
  MarkdownContentProps,
  MarkdownInstallationMethod,
} from "../schema";

export type { MarkdownContentProps } from "../schema";

export type MarkdownPreviewTabs = {
  label: string;
  platformLabel: string;
  selected?: string;
  onSelect?: (platform: string) => void;
  render: (platform: string) => ReactNode;
};

export type MarkdownInstallationTabs = {
  selected: typeof MarkdownInstallationMethod.Type;
  onSelect: (method: typeof MarkdownInstallationMethod.Type) => void;
};

type MarkdownTabControls = {
  previewTabs?: MarkdownPreviewTabs | undefined;
  installationTabs?: MarkdownInstallationTabs | undefined;
};

const renderMarkdown = ({
  codeBlocks,
  html,
  locale,
  messages,
  previewTabs,
  installationTabs,
}: Pick<MarkdownContentProps, "html" | "codeBlocks" | "locale" | "messages"> &
  MarkdownTabControls) => {
  const content: ReactNode[] = [];
  for (const segment of markdownSegments({ html, codeBlocks })) {
    const { block, index } = segment;
    content.push(
      <div
        data-markdown-prose=""
        key={`html-${index}`}
        dangerouslySetInnerHTML={{ __html: segment.html }}
      />,
    );
    if (block?.tabs) {
      const scoped =
        previewTabs?.selected &&
        block.tabs.every(({ platform }) => platform !== undefined);
      const platform = scoped
        ? (block.tabs.find(({ platform }) => platform === previewTabs?.selected)
            ?.platform ?? block.tabs[0].platform)
        : undefined;
      const tabs = platform
        ? block.tabs.filter((tab) => tab.platform === platform)
        : block.tabs;
      const labelFor = (tab: (typeof tabs)[number]) =>
        !scoped && tab.platformLabel
          ? `${tab.label} · ${tab.platformLabel}`
          : tab.label;
      const live = tabs.some(({ preview }) => preview !== undefined)
        ? previewTabs
        : undefined;
      const installation =
        tabs.every(({ installation }) => installation) &&
        new Set(tabs.map(({ installation }) => installation)).size ===
          tabs.length
          ? installationTabs
          : undefined;
      const selected = live
        ? tabs.findIndex(({ preview }) => preview === live.selected)
        : installation
          ? tabs.findIndex((tab) => tab.installation === installation.selected)
          : undefined;
      const tabValue = String(Math.max(0, selected ?? 0));
      const controlled =
        installation !== undefined ||
        (live?.selected !== undefined &&
          live.onSelect !== undefined &&
          tabs.every(({ preview }) => preview !== undefined));
      const Root = live ? "section" : "div";
      content.push(
        <Root
          className="my-5 min-w-0"
          key={`tabs-${index}`}
          aria-label={live?.label}
          data-markdown-preview-tabs={live ? "" : undefined}
        >
          {tabs.length === 1 && !live && tabs[0] ? (
            renderMarkdown({ ...tabs[0], locale, messages })
          ) : (
            <Tabs
              {...(controlled
                ? { value: tabValue }
                : {
                    defaultValue: live ? tabValue : markdownDefaultTab,
                  })}
              onValueChange={
                live?.onSelect || installation
                  ? (value) => {
                      const tab = tabs[Number(value)];
                      if (tab?.preview) live?.onSelect?.(tab.preview);
                      if (tab?.installation)
                        installation?.onSelect(tab.installation);
                    }
                  : undefined
              }
            >
              <TabsList
                aria-label={live?.platformLabel}
                variant="line"
                className={cn(markdownTabListClass, "items-end py-0")}
              >
                {tabs.map((panel, tab) => (
                  <TabsTrigger
                    key={tab}
                    value={String(tab)}
                    className="flex-none group-data-horizontal/tabs:after:-bottom-px"
                  >
                    {labelFor(panel)}
                  </TabsTrigger>
                ))}
              </TabsList>
              {tabs.map((panel, tab) => (
                <TabsContent
                  key={tab}
                  value={String(tab)}
                  aria-label={labelFor(panel)}
                >
                  {panel.preview && live?.render(panel.preview)}
                  {renderMarkdown({ ...panel, locale, messages })}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </Root>,
      );
    } else if (block)
      content.push(
        <div className="my-5" key={`code-${index}`}>
          <CodeBlock
            code={block.code}
            language={block.language}
            locale={locale}
            messages={messages}
          />
        </div>,
      );
  }

  return content;
};

export const MarkdownContent = ({
  classes,
  className,
  ...props
}: MarkdownContentProps & MarkdownTabControls) => (
  <div className={cn(classes?.root ?? markdownClass, className)}>
    {renderMarkdown(props)}
  </div>
);
