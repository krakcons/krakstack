import { Component } from "effect/ui";
import { BrowserHost } from "effect/ui/html";
import { Effect, Fiber } from "effect";
import { createRoot } from "react-dom/client";
import {
  getSupportFormMessages,
  SendSupport,
  type SupportFormMessages,
} from "@/components/support/index";
import { SupportDialog as HtmlSupportDialog } from "@/components/support/html";
import { SupportDialog as ReactSupportDialog } from "@/components/support/react";
import {
  type SupportClassOverrides,
  SupportProps,
  type SupportRequest,
} from "@/components/support/schema";

const demoSubmit = () => Effect.runPromise(Effect.sleep("600 millis"));

export const mountSupportPreview = (
  platform: "react" | "html",
  container: HTMLElement,
  locale: string,
  supportEmail: string,
  copy: Partial<SupportFormMessages>,
  onSubmit: (request: SupportRequest) => void | Promise<void> = demoSubmit,
  classes?: SupportClassOverrides,
) => {
  const messages = { [locale]: copy };
  if (platform === "react") {
    const react = createRoot(container);
    react.render(
      <ReactSupportDialog
        locale={locale}
        supportEmail={supportEmail}
        messages={messages}
        classes={classes}
        onSubmit={onSubmit}
      />,
    );
    return () => react.unmount();
  }
  const config = SupportProps.make({
    messages: getSupportFormMessages(locale, messages),
    supportEmail,
    classes,
  });
  const html = Effect.runFork(
    BrowserHost.mountEffect(
      HtmlSupportDialog.pipe(
        Component.provide(SendSupport.layerFromSubmit(onSubmit)),
      ),
      config,
      container,
      {
        head: false,
      },
    ).pipe(Effect.andThen(Effect.never), Effect.scoped),
  );
  return () => {
    Effect.runFork(Fiber.interrupt(html));
  };
};
