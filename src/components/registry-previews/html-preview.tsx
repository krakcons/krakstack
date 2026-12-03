import { useEffect, useRef, useState } from "react";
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
  // This is a seed, not live markup. A loader refresh must not overwrite
  // Effect UI's DOM or restart an already-mounted preview.
  const [seed] = useState(() =>
    rendered
      ? { markup: { __html: rendered.html }, state: rendered.state }
      : undefined,
  );
  const consumedSeed = useRef(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  useEffect(() => {
    const target = container.current;
    if (!target) return;
    const controller = new AbortController();
    let dispose: (() => void) | undefined;
    setStatus("loading");
    // Give a cancelled setup (e.g. Strict Mode) no chance to consume SSR state.
    void Promise.resolve()
      .then(() => {
        controller.signal.throwIfAborted();
        const state = consumedSeed.current ? undefined : seed?.state;
        consumedSeed.current = true;
        return mount(target, controller.signal, state);
      })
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
  }, [mount, seed]);

  return (
    <>
      <div
        ref={container}
        aria-busy={status === "loading"}
        dangerouslySetInnerHTML={seed?.markup}
      />
      {!seed && status === "loading" && (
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
