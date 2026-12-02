import { expect, it } from "@effect/vitest";
import { Effect, Hash, Redacted } from "effect";
import { Story } from "effect/ui/testing";
import { SendSupport, SupportDialogModel, SupportMessage } from "./index";

class TestFile extends File {
  [Hash.symbol]() {
    return Hash.random(this);
  }
}

const submit = SupportMessage.SubmittedForm({
  fields: Redacted.make({ message: "  Help  ", includeErrorDetails: false }),
});

it.effect("submits an inline form without opening a dialog first", () =>
  Effect.gen(function* () {
    const story = yield* Story.make(SupportDialogModel, { inline: true });
    story
      .send(submit)
      .expectExact(SendSupport)
      .resolve(SendSupport, SupportMessage.SendFinished({ accepted: true }));
    expect(Redacted.value(story.model.form).status).toBe("success");
  }),
);

it.effect(
  "retains attachments on failure and refuses dismissal while pending",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(SupportDialogModel, {});
      const file = new TestFile(["image"], "screen.png", { type: "image/png" });
      story
        .send(SupportMessage.RequestedOpen())
        .send(SupportMessage.AddedScreenshots({ files: Redacted.make([file]) }))
        .send(submit)
        .expectExact(SendSupport)
        .keepPending(SendSupport)
        .send(SupportMessage.RequestedClose());
      expect(story.model.open).toBe(true);
      story.resolve(
        SendSupport,
        SupportMessage.SendFinished({ accepted: false }),
      );
      expect(Redacted.value(story.model.form)).toMatchObject({
        status: "failed",
        attachments: [file],
      });
      story
        .send(submit)
        .expectExact(SendSupport)
        .resolve(SendSupport, SupportMessage.SendFinished({ accepted: true }));
      expect(Redacted.value(story.model.form)).toMatchObject({
        status: "success",
        attachments: [],
      });
    }),
);
