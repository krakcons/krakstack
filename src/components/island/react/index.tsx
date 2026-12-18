import { useEffect, useRef, useState } from "react";
import { Effect, Exit, Scope } from "effect";
import type { Component, Renderer } from "effect/ui";
import { BrowserHost, HtmlHydrate, type Html } from "effect/ui/html";
import { islandMessages } from "../index";
import type { IslandCopyProps } from "../schema";

export type RenderedHtmlPreview = {
  html: string;
  state: Renderer.State;
};

export type MountPreview = (
  container: HTMLElement,
  signal: AbortSignal,
  state?: Renderer.State,
) => Promise<() => void>;

export const makeEffectHtmlIslandMount =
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

export const EffectHtmlIsland = ({
  mount,
  rendered,
  ...copy
}: IslandCopyProps & {
  mount: MountPreview;
  rendered?: RenderedHtmlPreview | undefined;
}) => {
  const messages = islandMessages(copy);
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
          {messages.loading}
        </p>
      )}
      {status === "failed" && (
        <p role="alert" className="text-destructive text-sm">
          {messages.failed}
        </p>
      )}
    </>
  );
};
