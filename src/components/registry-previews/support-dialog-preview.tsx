import { Effect } from "effect";
import {
  getSupportFormMessages,
  type SupportFormProps,
} from "@/components/support";
import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClientOnlyFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import htmlSource from "../support/index.html.ts?raw";
import reactViews from "../support/index.react.tsx?raw";

const supportEmail = "support@krakconsultants.com";

export const getSupportPreviewProps = (): SupportFormProps => {
  const locale = getLocale();
  return {
    locale,
    supportEmail,
    onSubmit: () => Effect.runPromise(Effect.sleep("600 millis")),
  };
};

type Platform = "react" | "html";

const loadSupportPreview = createClientOnlyFn(
  () => import("./support-dialog-preview.client"),
);

const PlatformPreview = ({ platform }: { platform: Platform }) => {
  const locale = getLocale();
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  useEffect(() => {
    const target = container.current;
    if (!target) return;
    let active = true;
    let dispose: (() => void) | undefined;
    setStatus("loading");
    const messages = getSupportFormMessages(locale, undefined);
    void loadSupportPreview()
      .then(({ mountSupportPreview }) => {
        if (!active) return;
        dispose = mountSupportPreview(platform, target, {
          supportEmail,
          messages: {
            ...messages,
            title: m.support_feedback(),
            success: m.support_preview_success(),
          },
        });
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("failed");
      });
    return () => {
      active = false;
      dispose?.();
    };
  }, [locale, platform]);

  return (
    <div className="grid min-h-24 place-items-center">
      <div ref={container} aria-busy={status === "loading"} />
      {status === "loading" && (
        <p role="status" className="text-muted-foreground text-sm">
          {m.page_loading()}
        </p>
      )}
      {status === "failed" && (
        <p role="alert" className="text-destructive text-sm">
          {m.support_preview_load_failed()}
        </p>
      )}
    </div>
  );
};

export const SupportDialogPreview = () => {
  const platforms = [
    {
      id: "react",
      platform: m.support_preview_platform_react(),
      source: reactViews,
      language: "tsx",
    },
    {
      id: "html",
      platform: m.support_preview_platform_html(),
      source: htmlSource,
      language: "ts",
    },
  ] as const;

  return (
    <Tabs
      id="preview"
      defaultValue="preview-react"
      className="registry-example min-w-0"
    >
      <div className="overflow-x-auto">
        <TabsList
          variant="line"
          className="mb-1"
          aria-label={m.registry_docs_example()}
        >
          {platforms.flatMap(({ id, platform }) => [
            <TabsTrigger key={`preview-${id}`} value={`preview-${id}`}>
              {m.support_preview_tab({ platform })}
            </TabsTrigger>,
            <TabsTrigger key={`code-${id}`} value={`code-${id}`}>
              {m.support_code_tab({ platform })}
            </TabsTrigger>,
          ])}
        </TabsList>
      </div>
      {platforms.flatMap(({ id, source, language }) => [
        <TabsContent
          key={`preview-${id}`}
          value={`preview-${id}`}
          className="registry-example-preview bg-background rounded-lg border p-5 sm:p-8"
        >
          <p className="text-muted-foreground text-sm">
            {m.support_preview_local_only()}
          </p>
          <PlatformPreview platform={id} />
        </TabsContent>,
        <TabsContent
          key={`code-${id}`}
          value={`code-${id}`}
          className="max-h-[36rem] overflow-auto rounded-lg"
        >
          <CodeBlock code={source} language={language} />
        </TabsContent>,
      ])}
    </Tabs>
  );
};
