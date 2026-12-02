import { Component } from "effect/ui";
import { BrowserHost } from "effect/ui/html";
import { Effect, Fiber } from "effect";
import { createRoot } from "react-dom/client";
import {
  getSupportFormMessages,
  SendSupport,
  type SupportFormMessages,
} from "../support/index";
import { SupportDialog as HtmlSupportDialog } from "../support/html";
import { SupportDialog as ReactSupportDialog } from "../support/react";
import { SupportProps } from "../support/schema";

const onSubmit = () => Effect.runPromise(Effect.sleep("600 millis"));
const withSendSupport = Component.provide(
  SendSupport.layerFromSubmit(onSubmit),
);
const HtmlDialog = HtmlSupportDialog.pipe(withSendSupport);

export const mountSupportPreview = (
  platform: "react" | "html",
  container: HTMLElement,
  locale: string,
  supportEmail: string,
  copy: Partial<SupportFormMessages>,
) => {
  const messages = { [locale]: copy };
  if (platform === "react") {
    const react = createRoot(container);
    react.render(
      <ReactSupportDialog
        locale={locale}
        supportEmail={supportEmail}
        messages={messages}
        onSubmit={onSubmit}
      />,
    );
    return () => react.unmount();
  }
  const config = SupportProps.make({
    messages: getSupportFormMessages(locale, messages),
    supportEmail,
  });
  const html = Effect.runFork(
    BrowserHost.mountEffect(HtmlDialog, config, container, {
      head: false,
    }).pipe(Effect.andThen(Effect.never), Effect.scoped),
  );
  return () => {
    Effect.runFork(Fiber.interrupt(html));
  };
};
