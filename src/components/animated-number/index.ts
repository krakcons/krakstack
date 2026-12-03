import { Effect, Schema, Stream } from "effect";
import { Component, Subscription, UiSchema } from "effect/ui";
import { AnimatedNumberPropsSchema } from "./schema";

const Message = UiSchema.TaggedEnum({
  Frame: {
    now: Schema.Number,
    instant: Schema.Boolean,
  },
});

export const animatedNumberOptions = {
  name: "AnimatedNumber",
  props: AnimatedNumberPropsSchema,
  model: Schema.Struct({
    displayed: Schema.Number,
    target: Schema.Number,
    from: Schema.Number,
    start: Schema.NullOr(Schema.Number),
    duration: Schema.Number,
  }).annotate({ identifier: "AnimatedNumberModel" }),
  message: Message,
  restore: false,
} as const;

const Definition = Component.define(animatedNumberOptions);
const durationOf = (duration = 350) =>
  Number.isFinite(duration) ? Math.max(0, duration) : 0;
const frame = Effect.callback<typeof Message.Type>((resume) => {
  if (
    !globalThis.requestAnimationFrame ||
    globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ) {
    resume(Effect.succeed(Message.Frame({ now: 0, instant: true })));
    return;
  }
  const id = requestAnimationFrame((now) =>
    resume(
      Effect.succeed(
        Message.Frame({
          now,
          instant:
            globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")
              .matches ?? false,
        }),
      ),
    ),
  );
  return Effect.sync(() => cancelAnimationFrame(id));
});

const frames = Subscription.make(
  "animated-number/frames",
  Stream.forever(Stream.fromEffect(frame)),
);

type Model = typeof animatedNumberOptions.model.Type;
type NumberMessage = typeof Message.Type;
type Props = typeof AnimatedNumberPropsSchema.Type;

const update: (
  context: Component.Update<Model, NumberMessage, never, Props>,
  message: NumberMessage,
) => Model = Definition.update({
  Frame: ({ model, props }, { now, instant }) => {
    const target = props.value;
    const duration = durationOf(props.duration);
    if (
      instant ||
      !duration ||
      !Number.isFinite(target) ||
      !Number.isFinite(model.displayed)
    ) {
      return {
        displayed: target,
        target,
        duration,
        from: target,
        start: null,
      };
    }
    const changed =
      !Object.is(model.target, target) || model.duration !== duration;
    const start = changed ? now : (model.start ?? now);
    const from = changed ? model.displayed : model.from;
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - progress) ** 3;
    const displayed =
      progress === 1 ? target : from * (1 - eased) + target * eased;
    return { displayed, target, from, start, duration };
  },
});

export const animatedNumberBehaviours = {
  init: Definition.init(({ props }) => ({
    displayed: props.value,
    target: props.value,
    from: props.value,
    start: null,
    duration: durationOf(props.duration),
  })),
  update,
  subscriptions: Definition.subscriptions(({ model, props }) =>
    !Object.is(model.displayed, props.value) ? [frames] : [],
  ),
};
