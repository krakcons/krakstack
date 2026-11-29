import { Component, Subscription, UiSchema } from "@effect/ui";
import { Schema, Stream } from "effect";

export const CounterProps = Schema.Struct({
  initialCount: Schema.Int,
  step: Schema.Int.check(Schema.isGreaterThan(0)),
}).annotate({ identifier: "CounterProps" });
export type CounterProps = typeof CounterProps.Type;

export const counterDemoProps: CounterProps = { initialCount: 0, step: 1 };

const CounterModel = Schema.Struct({ count: Schema.Int }).annotate({
  identifier: "CounterModel",
});
export type CounterModel = typeof CounterModel.Type;

export const CounterMessage = UiSchema.TaggedEnum({
  ClickedDecrement: {},
  ClickedIncrement: {},
  Ticked: {},
}).annotate({ identifier: "CounterMessage" });

const autoIncrement = Subscription.make(
  "autoIncrement",
  Stream.tick("5 seconds").pipe(
    Stream.drop(1),
    Stream.map(() => CounterMessage.Ticked()),
  ),
);

export const counterOptions = {
  name: "Counter",
  props: CounterProps,
  model: CounterModel,
  message: CounterMessage,
} as const;

const CounterDef = Component.define(counterOptions);

export const counterBehavior = {
  init: CounterDef.init(({ props }) => ({ count: props.initialCount })),
  update: CounterDef.update({
    ClickedDecrement: ($) => $.evolve({ count: (n) => n - $.props.step }),
    ClickedIncrement: ($) => $.evolve({ count: (n) => n + $.props.step }),
    Ticked: ($) => $.evolve({ count: (n) => n + 1 }),
  }),
  subscriptions: () => [autoIncrement],
};
