import { createClientOnlyFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Button } from "../button/react";
import { PlatformExample } from "@/components/registry-example";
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
        <Button variant="destructive" onClick={press}>
          {m.button_preview_destructive()}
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
          destructive: m.button_preview_destructive(),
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

export const ButtonPreview = () => (
  <PlatformExample
    platforms={[
      {
        id: "react",
        label: m.support_preview_platform_react(),
        usage: `import { Button } from "@/components/button/react";

export const SaveButton = ({ onSave }: { onSave: () => void }) => (
  <Button variant="outline" onClick={onSave}>Save</Button>
);`,
        language: "tsx",
        preview: <ReactPreview />,
      },
      {
        id: "html",
        label: m.support_preview_platform_html(),
        usage: `import type { Html } from "@effect/ui/html";
import { Button } from "@/components/button/html";

type Message = { readonly _tag: "ClickedSave" };

export const SaveButton = (h: Html.H<Message>) =>
  Button(h, {
    variant: "outline",
    onPress: { _tag: "ClickedSave" },
  }).children("Save");`,
        language: "ts",
        preview: <HtmlPreview />,
      },
      {
        id: "native",
        label: m.button_preview_native_platform(),
        language: "ts",
        usage: `import { UiSchema } from "@effect/ui";
import { Native } from "@effect/ui-native";
import * as Appearance from "@effect/ui-native/kit/Appearance";
import { Button } from "@krak-stack/registry/button/native";
import { Schema } from "effect";

const ColorScheme = Schema.Literals(["light", "dark"]);
const Message = UiSchema.TaggedEnum({
  AppearanceChanged: { appearance: ColorScheme },
  Pressed: {},
});

export const Example = Native.component({
  name: "ThemedButtonExample",
  model: Schema.Struct({ appearance: ColorScheme, count: Schema.Number }),
  message: Message,
}).make({
  init: () => ({ appearance: "light", count: 0 }),
  subscriptions: () => [
    Appearance.onChange((appearance) => Message.AppearanceChanged({ appearance })),
  ],
  update: {
    AppearanceChanged: ($, { appearance }) => $.evolve({ appearance }),
    Pressed: ($) => $.evolve({ count: $.model.count + 1 }),
  },
  view: (h, { appearance, count }) =>
    Button(h, {
      label: \`Pressed \${count} times\`,
      appearance,
      onPress: Message.Pressed(),
    }),
});`,
        preview: (
          <p className="text-muted-foreground text-center text-sm">
            {m.button_preview_native_note()}
          </p>
        ),
      },
    ]}
  />
);
