import { Context, Effect, Layer } from "effect";
import { MessageLog } from "effect/ui";
import { useEffect, useState, type ReactNode } from "react";
import { ModelMessageLogContext } from "@/lib/effect-ui-adapter/use-model";

export const ReactPreviewDevTools = ({ children }: { children: ReactNode }) => {
  const [messageLog, setMessageLog] = useState<MessageLog.MessageLog | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();
    const publish = (log: MessageLog.MessageLog) => {
      if (!controller.signal.aborted) setMessageLog(log);
    };
    void Effect.runPromise(
      Effect.scoped(
        Effect.gen(function* () {
          const { DevTools } = yield* Effect.promise(
            () => import("@effect/ui-devtools"),
          );
          const inspector = yield* Layer.build(
            DevTools.layer({ webMcp: false }),
          );
          publish(Context.get(inspector, MessageLog.MessageLog));
          yield* Effect.never;
        }),
      ),
      { signal: controller.signal },
    ).catch(() => publish(MessageLog.noop));
    return () => controller.abort();
  }, []);

  return (
    <ModelMessageLogContext.Provider value={messageLog}>
      {children}
    </ModelMessageLogContext.Provider>
  );
};
