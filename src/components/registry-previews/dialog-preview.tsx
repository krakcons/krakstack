import { createClientOnlyFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { PlatformExample } from "@/components/registry-example";
import { m } from "@/paraglide/messages";
import { Dialog } from "../dialog/react";

const loadHtml = createClientOnlyFn(() => import("./dialog-preview.client"));

const getPreviewCopy = () => ({
  triggerLabel: m.dialog_preview_open(),
  closeLabel: m.dialog_preview_close(),
  title: m.dialog_preview_title(),
  description: m.dialog_preview_description(),
});

const ReactPreview = () => {
  const [open, setOpen] = useState(false);
  return <Dialog {...getPreviewCopy()} open={open} onOpenChange={setOpen} />;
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
      .then(({ mountDialogPreview }) => {
        if (!active) return;
        dispose = mountDialogPreview(target, getPreviewCopy());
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
        <p role="alert">{m.dialog_preview_load_failed()}</p>
      )}
    </>
  );
};

export const DialogPreview = () => (
  <PlatformExample
    platforms={[
      {
        id: "react",
        label: m.support_preview_platform_react(),
        language: "tsx",
        preview: (
          <div className="grid justify-items-center">
            <ReactPreview />
          </div>
        ),
        usage: `import { useState } from "react";
import { Dialog } from "@krak-stack/registry/dialog/react";

export const Example = () => {
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      triggerLabel="Open dialog"
      title="About this preview"
      description="Press Escape or use the Close button to dismiss."
      closeLabel="Close"
    />
  );
};`,
      },
      {
        id: "html",
        label: m.support_preview_platform_html(),
        language: "ts",
        preview: (
          <div className="grid justify-items-center">
            <HtmlPreview />
          </div>
        ),
        usage: `import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { Dialog } from "@krak-stack/registry/dialog/html";

export const Example = Html.component({
  name: "DialogExample",
  props: Schema.Struct({}),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: UiSchema.TaggedEnum({ Open: {}, Close: {} }),
}).make({
  init: () => ({ open: false }),
  update: {
    Open: ($) => $.evolve({ open: true }),
    Close: ($) => $.evolve({ open: false }),
  },
  view: (h, { open }) =>
    Dialog(h, {
      open,
      onOpen: () => ({ _tag: "Open" }),
      onClose: () => ({ _tag: "Close" }),
      triggerLabel: "Open dialog",
      title: "About this preview",
      description: "Press Escape or use the Close button to dismiss.",
      closeLabel: "Close",
    }),
});`,
      },
    ]}
  />
);
