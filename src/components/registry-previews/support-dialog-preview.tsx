import { Effect } from "effect";
import type { SupportFormProps } from "@/components/support";
import { PlatformExample } from "@/components/registry-example";
import { createClientOnlyFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

const supportEmail = "support@krakconsultants.com";
const supportValidationMessages = () => ({
  invalidMessage: m.support_invalid_message(),
  invalidReplyEmail: m.support_invalid_reply_email(),
});

export const getSupportPreviewProps = (): SupportFormProps => {
  const locale = getLocale();
  return {
    locale,
    supportEmail,
    messages: { [locale]: supportValidationMessages() },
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
    void loadSupportPreview()
      .then(({ mountSupportPreview }) => {
        if (!active) return;
        dispose = mountSupportPreview(platform, target, locale, supportEmail, {
          ...supportValidationMessages(),
          title: m.support_feedback(),
          success: m.support_preview_success(),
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

export const SupportDialogPreview = () => (
  <PlatformExample
    platforms={[
      {
        id: "react",
        label: m.support_preview_platform_react(),
        usage: `import { SupportDialog } from "@/components/support/react";

<SupportDialog onSubmit={sendSupportRequest} />;`,
        preview: <SupportPlatformPreview platform="react" />,
        language: "tsx",
      },
      {
        id: "html",
        label: m.support_preview_platform_html(),
        usage: `import { Component } from "effect/ui";
import { BrowserHost } from "effect/ui/html";
import { Effect } from "effect";
import { getSupportFormMessages, SendSupport } from "@/components/support/index";
import { SupportDialog } from "@/components/support/html";
import { SupportProps } from "@/components/support/schema";

const dialog = SupportDialog.pipe(
  Component.provide(SendSupport.layerFromSubmit(sendSupportRequest)),
);

Effect.runFork(Effect.scoped(Effect.gen(function* () {
  yield* BrowserHost.mountEffect(
    dialog,
    SupportProps.make({ messages: getSupportFormMessages(locale) }),
    container,
  );
  yield* Effect.never;
})));`,
        preview: <SupportPlatformPreview platform="html" />,
        language: "ts",
      },
    ]}
  />
);

const SupportPlatformPreview = ({ platform }: { platform: Platform }) => (
  <>
    <p className="text-muted-foreground text-sm">
      {m.support_preview_local_only()}
    </p>
    <PlatformPreview platform={platform} />
    {platform === "html" && (
      <p className="text-muted-foreground text-sm">
        {m.support_preview_html_source_only()}
      </p>
    )}
  </>
);
