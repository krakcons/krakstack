import { createClientOnlyFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Button } from "../button/index.react";
import reactSource from "../button/index.react.tsx?raw";
import htmlSource from "../button/index.html.ts?raw";
import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { m } from "@/paraglide/messages";

const loadHtml = createClientOnlyFn(() => import("./button-preview.client"));

const ReactPreview = () => {
  const [count, setCount] = useState(0);
  const press = () => setCount((current) => current + 1);
  return (
    <div className="grid justify-items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={press}>{m.button_preview_primary()}</Button>
        <Button variant="outline" onClick={press}>
          {m.button_preview_outline()}
        </Button>
        <Button variant="ghost" onClick={press}>
          {m.button_preview_ghost()}
        </Button>
        <Button disabled>{m.button_preview_disabled()}</Button>
      </div>
      <output className="text-muted-foreground text-sm">{count}</output>
    </div>
  );
};

const HtmlPreview = () => {
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  useEffect(() => {
    const target = container.current;
    if (!target) return;
    let active = true;
    let dispose: (() => void) | undefined;
    void loadHtml()
      .then(({ mountButtonPreview }) => {
        if (!active) return;
        dispose = mountButtonPreview(target, {
          primary: m.button_preview_primary(),
          outline: m.button_preview_outline(),
          ghost: m.button_preview_ghost(),
          disabled: m.button_preview_disabled(),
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
  }, []);
  return (
    <>
      <div ref={container} aria-busy={status === "loading"} />
      {status === "loading" && <p role="status">{m.page_loading()}</p>}
      {status === "failed" && (
        <p role="alert">{m.button_preview_load_failed()}</p>
      )}
    </>
  );
};

export const ButtonPreview = () => {
  const platforms = [
    {
      id: "react",
      label: m.support_preview_platform_react(),
      source: reactSource,
      language: "tsx",
      Preview: ReactPreview,
    },
    {
      id: "html",
      label: m.support_preview_platform_html(),
      source: htmlSource,
      language: "ts",
      Preview: HtmlPreview,
    },
  ];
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
          {platforms.flatMap(({ id, label }) => [
            <TabsTrigger key={`preview-${id}`} value={`preview-${id}`}>
              {m.support_preview_tab({ platform: label })}
            </TabsTrigger>,
            <TabsTrigger key={`code-${id}`} value={`code-${id}`}>
              {m.support_code_tab({ platform: label })}
            </TabsTrigger>,
          ])}
        </TabsList>
      </div>
      {platforms.flatMap(({ id, source, language, Preview }) => [
        <TabsContent
          key={`preview-${id}`}
          value={`preview-${id}`}
          className="registry-example-preview bg-background rounded-lg border p-5 sm:p-8"
        >
          <Preview />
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
