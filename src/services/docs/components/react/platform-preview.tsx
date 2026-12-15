import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Effect, Exit, Scope } from "effect";
import type { Component, Renderer } from "effect/ui";
import { BrowserHost, HtmlHydrate, type Html } from "effect/ui/html";

export type RenderedHtmlPreview = {
  html: string;
  state: Renderer.State;
};

export type MountPreview = (
  container: HTMLElement,
  signal: AbortSignal,
  state?: Renderer.State,
) => Promise<() => void>;

export const makeHtmlPreviewMount =
  <Name extends string, Props, Model, Msg>(
    preview: Component.Members<
      Name,
      Props,
      Model,
      Msg,
      never,
      never,
      Html.Elements
    >,
    props: Props,
  ): MountPreview =>
  async (target, signal, state) => {
    const scope = Scope.makeUnsafe();
    const close = () => Effect.runPromise(Scope.close(scope, Exit.void));
    const input = Effect.succeed(props);
    const mount = state
      ? HtmlHydrate.hydrateEffect(preview, input, target, state, {
          head: false,
        })
      : Effect.sync(() => target.replaceChildren()).pipe(
          Effect.andThen(
            BrowserHost.mountEffect(preview, input, target, { head: false }),
          ),
        );
    try {
      await Effect.runPromise(
        Scope.provide(
          mount.pipe(Effect.flatMap((root) => root.adopted)),
          scope,
        ),
        { signal },
      );
      return () => {
        void close();
      };
    } catch (error) {
      await close();
      throw error;
    }
  };

const HtmlPreview = ({
  mount,
  rendered,
  labels,
}: {
  mount: MountPreview;
  rendered?: RenderedHtmlPreview | undefined;
  labels: { loading: string; failed: string };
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
          {labels.loading}
        </p>
      )}
      {status === "failed" && (
        <p role="alert" className="text-destructive text-sm">
          {labels.failed}
        </p>
      )}
    </>
  );
};

type PlatformPreviewProps =
  | { platform: "react"; children: ReactNode; fallback?: ReactNode }
  | {
      platform: "html";
      mount: MountPreview;
      rendered?: RenderedHtmlPreview | undefined;
      labels: { loading: string; failed: string };
    };

export const PlatformPreview = (props: PlatformPreviewProps) => (
  <div
    className="registry-example-preview bg-background rounded-lg border p-5 sm:p-8"
    data-live-preview=""
  >
    {props.platform === "react" ? (
      <Suspense
        fallback={
          props.fallback ?? <div className="min-h-24" aria-hidden="true" />
        }
      >
        {props.children}
      </Suspense>
    ) : (
      <HtmlPreview
        mount={props.mount}
        rendered={props.rendered}
        labels={props.labels}
      />
    )}
  </div>
);
