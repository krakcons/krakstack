import { useEffect, useRef, useState } from "react";
import { m } from "@/paraglide/messages";

type MountPreview = (
  container: HTMLElement,
  signal: AbortSignal,
) => Promise<() => void>;

export const HtmlPreview = ({ mount }: { mount: MountPreview }) => {
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  useEffect(() => {
    const target = container.current;
    if (!target) return;
    const controller = new AbortController();
    let dispose: (() => void) | undefined;
    setStatus("loading");
    void mount(target, controller.signal)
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
  }, [mount]);

  return (
    <>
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
    </>
  );
};
