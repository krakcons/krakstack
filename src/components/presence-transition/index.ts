import { Schema, Stream } from "effect";
import { Component, Subscription, UiSchema } from "effect/ui";
import { PresenceTransitionPropsSchema } from "./schema";

export const PresenceMessage = UiSchema.TaggedEnum({ Opened: {}, Exited: {} });

export const presenceTransitionOptions = {
  name: "PresenceTransition",
  props: PresenceTransitionPropsSchema,
  model: Schema.Struct({ retained: Schema.Boolean }).annotate({
    identifier: "PresenceTransitionModel",
  }),
  message: PresenceMessage,
  restore: false,
} as const;

const Definition = Component.define(presenceTransitionOptions);
const opened = Subscription.make(
  "presence-transition/opened",
  Stream.succeed(PresenceMessage.Opened()),
);

type Model = typeof presenceTransitionOptions.model.Type;
type Message = typeof PresenceMessage.Type;
type Props = typeof PresenceTransitionPropsSchema.Type;

const update: (
  context: Component.Update<Model, Message, never, Props>,
  message: Message,
) => Model = Definition.update({
  Opened: ({ model, props }) => (props.open ? { retained: true } : model),
  Exited: ({ model, props }) => (props.open ? model : { retained: false }),
});

export const presenceTransitionBehaviours = {
  init: Definition.init(({ props }) => ({ retained: props.open })),
  update,
  subscriptions: Definition.subscriptions(({ model, props }) => [
    props.open && !model.retained && opened,
  ]),
};

/** One animation controller per DOM element, including interrupted reversals. */
export const presenceMotion = (element: HTMLDivElement, exited: () => void) => {
  let active: Animation | undefined;
  let open = true;
  const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  const stop = () => {
    if (!active) return;
    active.onfinish = null;
    active.cancel();
    active = undefined;
  };
  const settle = () => {
    stop();
    if (!open) exited();
  };
  const onMotion = () => {
    if (reduced?.matches && active) settle();
  };
  reduced?.addEventListener("change", onMotion);
  return {
    update(next: boolean, duration: number, enter = false) {
      if (next === open && !enter) return;
      open = next;
      const from = active
        ? {
            opacity: getComputedStyle(element).opacity,
            transform: getComputedStyle(element).transform,
          }
        : {
            opacity: open ? 0 : 1,
            transform: open ? "translateY(4px)" : "none",
          };
      stop();
      if (
        !element.animate ||
        reduced?.matches ||
        !Number.isFinite(duration) ||
        duration <= 0
      ) {
        settle();
        return;
      }
      active = element.animate(
        [
          from,
          {
            opacity: open ? 1 : 0,
            transform: open ? "none" : "translateY(4px)",
          },
        ],
        { duration, easing: "cubic-bezier(0.2, 0, 0, 1)" },
      );
      active.onfinish = settle;
    },
    dispose() {
      stop();
      reduced?.removeEventListener("change", onMotion);
    },
  };
};
