import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { Component, View } from "effect/ui";
import { Story } from "effect/ui/testing";
import {
  CounterMessage,
  SaveCount,
  counterBehaviours,
  counterOptions,
} from "./index";

const Model = Component.define(counterOptions).make({
  ...counterBehaviours,
  view: () => View.text(""),
});

it.effect("counts in both directions and resets to the starting value", () =>
  Effect.gen(function* () {
    const story = yield* Story.make(Model, {
      counterId: "test",
      initialCount: 1,
    });
    story.loaded("savedCount", null);
    expect(story.model.count).toBe(1);

    story.send(CounterMessage.Decremented());
    story.send(CounterMessage.Decremented());
    expect(story.model.count).toBe(-1);

    story.send(CounterMessage.Incremented());
    expect(story.model.count).toBe(0);

    story.send(CounterMessage.Reset());
    expect(story.model.count).toBe(1);
  }),
);

it.effect("keeps the count within the safe integer range", () =>
  Effect.gen(function* () {
    const max = yield* Story.make(Model, {
      counterId: "max",
      initialCount: Number.MAX_SAFE_INTEGER,
    });
    max.loaded("savedCount", null);
    max.send(CounterMessage.Incremented());
    expect(max.model.count).toBe(Number.MAX_SAFE_INTEGER);

    const min = yield* Story.make(Model, {
      counterId: "min",
      initialCount: Number.MIN_SAFE_INTEGER,
    });
    min.loaded("savedCount", null);
    min.send(CounterMessage.Decremented());
    expect(min.model.count).toBe(Number.MIN_SAFE_INTEGER);
  }),
);

it.effect(
  "saves the current value and permits retry after a failed write",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(Model, { counterId: "test" });
      story.loaded("savedCount", null);
      story.send(CounterMessage.Incremented());
      const save = SaveCount.make({ counterId: "test", count: 1 });
      story
        .send(CounterMessage.SaveRequested())
        .expectExact(save)
        .keepPending(save);
      expect(story.model.saveStatus).toBe("saving");
      story.send(CounterMessage.SaveRequested()).expectExact(save);
      story.resolve(SaveCount, CounterMessage.SaveFinished({ ok: false }));
      expect(story.model.saveStatus).toBe("failed");
      story.loaded("savedCount", null);
      story.send(CounterMessage.SaveRequested()).expectExact(save);
      story.resolve(SaveCount, CounterMessage.SaveFinished({ ok: true }));
      story.loaded("savedCount", 1);
      expect(story.model.saveStatus).toBe("idle");
    }),
);
