import { Component } from "@effect/ui";
import { BrowserHost } from "@effect/ui/html";
import { Effect, Fiber } from "effect";
import { createRoot } from "react-dom/client";
import { SendSupport, SupportDialogModel } from "../support/index";
import { SupportDialogHtml } from "../support/index.html";
import { SupportDialogReact } from "../support/index.react";
import { SupportProps } from "../support/schema";

const onSubmit = () => Effect.runPromise(Effect.sleep("600 millis"));
const withSendSupport = Component.provide(
  SendSupport.layerFromSubmit(onSubmit),
);
const ReactModel = SupportDialogModel.pipe(withSendSupport);
const HtmlDialog = SupportDialogHtml.pipe(withSendSupport);

export const mountSupportPreview = (
  platform: "react" | "html",
  container: HTMLElement,
  props: Parameters<typeof SupportProps.make>[0],
) => {
  const config = SupportProps.make(props);
  if (platform === "react") {
    const react = createRoot(container);
    react.render(<SupportDialogReact config={config} component={ReactModel} />);
    return () => react.unmount();
  }
  const html = Effect.runFork(
    BrowserHost.mountEffect(HtmlDialog, config, container, {
      head: false,
    }).pipe(Effect.andThen(Effect.never), Effect.scoped),
  );
  return () => {
    Effect.runFork(Fiber.interrupt(html));
  };
};
