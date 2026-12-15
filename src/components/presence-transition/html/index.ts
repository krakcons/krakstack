import { Effect, Queue, Schema, Stream } from "effect";
import { Mount, View } from "effect/ui";
import { Html } from "effect/ui/html";
import {
  PresenceMessage,
  presenceMotion,
  presenceTransitionBehaviours,
  presenceTransitionOptions,
} from "../index";

export type { PresenceTransitionProps } from "../schema";

const Animate = Mount.makeStream(
  "PresenceTransition/Animate",
  {
    args: {
      open: Schema.Boolean,
      duration: Schema.Number,
      enter: Schema.Boolean,
    },
  },
  (element: HTMLDivElement, initial, changes) =>
    Stream.callback<typeof PresenceMessage.Type>((queue) =>
      Effect.gen(function* () {
        const controller = yield* Effect.acquireRelease(
          Effect.sync(() =>
            presenceMotion(element, () => {
              Queue.offerUnsafe(queue, PresenceMessage.Exited());
            }),
          ),
          (motion) => Effect.sync(() => motion.dispose()),
        );
        controller.update(initial.open, initial.duration, initial.enter);
        yield* Stream.runForEach(changes, ({ open, duration }) =>
          Effect.sync(() => controller.update(open, duration)),
        );
      }),
    ),
);

export const PresenceTransition = Html.component({
  ...presenceTransitionOptions,
  slots: ["content"],
}).make({
  ...presenceTransitionBehaviours,
  view: (h, model) => {
    const { open, duration = 180, className } = h.props;
    if (!open && !model.retained) return View.text("");
    return h.div
      .attrs({
        inert: open ? undefined : "",
        "data-slot": "presence-transition",
        "aria-hidden": open ? undefined : "true",
      })
      .class(className)
      .onMount(Animate({ open, duration, enter: open && !model.retained }))
      .children(h.slots.content);
  },
});
