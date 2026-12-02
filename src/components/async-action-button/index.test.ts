import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { Story } from "effect/ui/testing";
import {
  AsyncActionButtonMessage,
  AsyncActionButtonModel,
  RunAsyncAction,
} from "./index";

it.effect(
  "runs at most one action at a time and accepts retry after failure",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(AsyncActionButtonModel, {});
      const activate = AsyncActionButtonMessage.Activated();
      story
        .send(activate)
        .expectExact(RunAsyncAction)
        .keepPending(RunAsyncAction);
      story.send(activate).expectExact(RunAsyncAction);
      expect(story.model.status).toBe("pending");
      story.resolve(
        RunAsyncAction,
        AsyncActionButtonMessage.Finished({ success: false }),
      );
      expect(story.model.status).toBe("error");
      story
        .send(activate)
        .expectExact(RunAsyncAction)
        .resolve(
          RunAsyncAction,
          AsyncActionButtonMessage.Finished({ success: true }),
        );
      expect(story.model.status).toBe("success");
    }),
);
