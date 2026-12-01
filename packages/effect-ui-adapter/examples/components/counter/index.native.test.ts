import { Locator, Scene } from "@effect/ui/testing";
import { it } from "@effect/vitest";
import { Effect } from "effect";
import { NativeCounter } from "./index.native.ts";
import { CounterMessage } from "./index.ts";

it.effect("updates the native counter on presses and timer ticks", () =>
  Effect.gen(function* () {
    const scene = yield* Scene.make(NativeCounter, { initialCount: 10, step: 3 });

    scene
      .expect(Locator.text("10"))
      .toExist()
      .fire(Locator.text("+"), "press", { x: 0, y: 0 })
      .expect(Locator.text("13"))
      .toExist()
      .subscription("autoIncrement", CounterMessage.Ticked())
      .expect(Locator.text("14"))
      .toExist()
      .fire(Locator.text("−"), "press", { x: 0, y: 0 })
      .expect(Locator.text("11"))
      .toExist();
  }),
);
