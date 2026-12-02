import { useEffect, useMemo, useRef, useState } from "react";
import type { Renderer } from "effect/ui";
import { m } from "@/paraglide/messages";

export type RenderedHtmlPreview = {
  html: string;
  state: Renderer.State;
};

type MountPreview = (
  container: HTMLElement,
  signal: AbortSignal,
  state?: Renderer.State,
) => Promise<() => void>;

export const HtmlPreview = ({
  mount,
  rendered,
}: {
  mount: MountPreview;
  rendered?: RenderedHtmlPreview | undefined;
}) => {
  const container = useRef<HTMLDivElement>(null);
  const adopted = useRef(false);
  // React owns the container; Effect UI owns its contents after hydration.
  const markup = useMemo(
    () => (rendered ? { __html: rendered.html } : undefined),
    [rendered?.html],
  );
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  useEffect(() => {
    const target = container.current;
    if (!target) return;
    const controller = new AbortController();
    let dispose: (() => void) | undefined;
    setStatus("loading");
    const state = adopted.current ? undefined : rendered?.state;
    adopted.current = true;
    void mount(target, controller.signal, state)
      .then((cleanup) => {
        if (controller.signal.aborted) {
          cleanup();
          return;
        }
        dispose = cleanup;
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("failed");
      });
    return () => {
      controller.abort();
      dispose?.();
    };
  }, [mount, rendered]);

  return (
    <>
      <div
        ref={container}
        aria-busy={status === "loading"}
        dangerouslySetInnerHTML={markup}
      />
      {!rendered && status === "loading" && (
        <p role="status" className="text-muted-foreground text-sm">
          {m.page_loading()}
        </p>
      )}
      {status === "failed" && (
        <p role="alert" className="text-destructive text-sm">
          {m.support_preview_load_failed()}
        </p>
      )}
    </>
  );
};
