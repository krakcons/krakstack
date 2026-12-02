import { createClientOnlyFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { PlatformExample } from "@/components/registry-example";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { Field } from "../field/react";

const loadHtml = createClientOnlyFn(() => import("./field-preview.client"));

const getPreviewCopy = () => ({
  email: m.field_preview_email(),
  emailError: m.support_invalid_reply_email(),
  message: m.field_preview_message(),
  description: m.field_preview_description(),
});

const ReactPreview = () => {
  const copy = getPreviewCopy();
  return (
    <div className="mx-auto grid max-w-sm gap-4">
      <Field
        type="email"
        label={copy.email}
        defaultValue="example"
        error={copy.emailError}
      />
      <Field
        type="textarea"
        label={copy.message}
        rows={3}
        description={copy.description}
      />
    </div>
  );
};

const HtmlPreview = () => {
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
    void loadHtml()
      .then(({ mountFieldPreview }) => {
        if (!active) return;
        dispose = mountFieldPreview(target, getPreviewCopy());
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("failed");
      });
    return () => {
      active = false;
      dispose?.();
    };
  }, [locale]);
  return (
    <div className="mx-auto max-w-sm">
      <div ref={container} aria-busy={status === "loading"} />
      {status === "loading" && <p role="status">{m.page_loading()}</p>}
      {status === "failed" && (
        <p role="alert">{m.field_preview_load_failed()}</p>
      )}
    </div>
  );
};

export const FieldPreview = () => (
  <PlatformExample
    platforms={[
      {
        id: "react",
        label: m.support_preview_platform_react(),
        language: "tsx",
        preview: <ReactPreview />,
        usage: `import { Field } from "@krak-stack/registry/field/react";

export const Example = () => (
  <Field
    type="email"
    name="email"
    className="rounded-lg"
    label=${JSON.stringify(m.field_preview_email())}
    defaultValue="example"
    error=${JSON.stringify(m.support_invalid_reply_email())}
  />
);`,
      },
      {
        id: "html",
        label: m.support_preview_platform_html(),
        language: "ts",
        preview: <HtmlPreview />,
        usage: `import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Field } from "@krak-stack/registry/field/html";

export const Example = Html.component({
  name: "FieldExample",
  props: Schema.Struct({}),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: () => undefined,
  view: (h) =>
    Field(h, {
      key: "email",
      className: "rounded-lg",
      label: ${JSON.stringify(m.field_preview_email())},
      error: ${JSON.stringify(m.support_invalid_reply_email())},
      control: h.input
        .attr("type", "email")
        .attr("name", "email")
        .attr("value", "example"),
    }),
});`,
      },
    ]}
  />
);
