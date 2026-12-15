import { Effect, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";
import { observeHeight } from "../index";
import { AutoHeightPropsSchema } from "../schema";

export type { AutoHeightProps } from "../schema";

const ObserveHeight = Mount.make(
  "AutoHeight/ObserveHeight",
  {
    args: { duration: Schema.Number },
  },
  (wrapper: HTMLDivElement, initial, changes) =>
    Effect.gen(function* () {
      const content = wrapper.firstElementChild;
      if (!(content instanceof HTMLDivElement)) return Component.noop;
      let duration = initial.duration;
      yield* Effect.acquireRelease(
        Effect.sync(() => observeHeight(wrapper, content, () => duration)),
        (dispose) => Effect.sync(dispose),
      );
      return yield* Stream.runForEach(changes, (args) =>
        Effect.sync(() => {
          duration = args.duration;
        }),
      ).pipe(Effect.as(Component.noop));
    }).pipe(Effect.scoped),
);

export const AutoHeight = Html.component({
  name: "AutoHeight",
  props: AutoHeightPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  slots: ["content"],
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div
      .attr("data-slot", "auto-height")
      .class(h.props.className)
      .style({ overflow: "clip", boxSizing: "content-box" })
      .onMount(ObserveHeight({ duration: h.props.duration ?? 200 }))
      .children(
        h.div
          .class(h.props.contentClassName)
          .style({ display: "flow-root" })
          .children(h.slots.content),
      ),
});
