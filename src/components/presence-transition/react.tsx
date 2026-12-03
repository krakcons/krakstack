import { Component, View } from "effect/ui";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useModel } from "@/lib/effect-ui-adapter/use-model";
import {
  PresenceMessage,
  presenceMotion,
  presenceTransitionBehaviours,
  presenceTransitionOptions,
} from "./index";
import type { PresenceTransitionProps as SharedProps } from "./schema";

export type PresenceTransitionProps = SharedProps & { children: ReactNode };

const Model = Component.define(presenceTransitionOptions).make({
  ...presenceTransitionBehaviours,
  view: () => View.text(""),
});

/** Exit content becomes inert immediately, then unmounts after its animation. */
export const PresenceTransition = ({
  open,
  children,
  duration = 180,
  className,
}: PresenceTransitionProps) => {
  const { model, send } = useModel(Model, { open, duration });
  const ref = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof presenceMotion> | undefined>(
    undefined,
  );
  const seen = useRef(false);
  const mounted = open || model.retained;
  useLayoutEffect(() => {
    if (!ref.current) {
      seen.current = true;
      return;
    }
    controller.current = presenceMotion(ref.current, () =>
      send(PresenceMessage.Exited()),
    );
    return () => {
      controller.current?.dispose();
      controller.current = undefined;
    };
  }, [mounted, send]);
  useLayoutEffect(() => {
    controller.current?.update(open, duration, open && seen.current);
    seen.current = !open;
  }, [open, duration]);
  return mounted ? (
    <div
      ref={ref}
      data-slot="presence-transition"
      className={className}
      inert={!open}
      aria-hidden={!open ? true : undefined}
    >
      {children}
    </div>
  ) : null;
};
