// @vitest-environment jsdom
import { Component } from "@effect/ui";
import { Story } from "@effect/ui/testing";
import { expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Effect, Hash, Redacted } from "effect";
import { createElement } from "react";
import { afterEach, vi } from "vitest";
import { SupportDialogHtml, SupportPageHtml } from "./index.html";
import { SupportDialogReact } from "./index.react";
import { SendSupport, SupportDialogModel, SupportMessage } from "./index";
import { SupportProps } from "./schema";

afterEach(cleanup);

class TestFile extends File {
  [Hash.symbol]() {
    return Hash.random(this);
  }
}

const messages = {
  title: "Support",
  replyEmail: "Reply email",
  attach: "Attach screenshots",
  invalidAttachments: "Invalid attachments",
  removeAttachment: "Remove screenshot",
  submit: "Send",
  pending: "Sending",
  success: "Sent",
  close: "Close",
  invalid: "Enter a message",
  failed: "Try again",
};
const config = SupportProps.make({ messages, askForReplyEmail: false });

it.effect(
  "runs the command from an inline HTML page without opening a dialog",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(SupportPageHtml, config);
      story
        .send(
          SupportMessage.SubmittedForm({
            fields: Redacted.make({
              message: "Help",
              includeErrorDetails: false,
            }),
          }),
        )
        .expectExact(SendSupport)
        .resolve(SendSupport, SupportMessage.SendFinished({ accepted: true }));
      expect(Redacted.value(story.model.form).status).toBe("success");
    }),
);

it("submits from an inline React page without opening a dialog", async () => {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const component = SupportDialogModel.pipe(
    Component.provide(SendSupport.layerFromSubmit(onSubmit)),
  );
  render(
    createElement(SupportDialogReact, {
      config: { ...config, inline: true },
      component,
    }),
  );
  fireEvent.change(screen.getByRole("textbox", { name: messages.title }), {
    target: { value: "Help" },
  });
  fireEvent.click(screen.getByRole("button", { name: messages.submit }));
  expect((await screen.findByRole("status")).textContent).toContain(
    messages.success,
  );
  expect(onSubmit).toHaveBeenCalledWith({ message: "Help", attachments: [] });
});

it.effect(
  "retains attachments after failure and refuses dismissal during submission",
  () =>
    Effect.gen(function* () {
      const story = yield* Story.make(SupportDialogHtml, config);
      const file = new TestFile(["image"], "screen.png", { type: "image/png" });
      const submit = SupportMessage.SubmittedForm({
        fields: Redacted.make({
          message: "  Help  ",
          includeErrorDetails: false,
        }),
      });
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

it("keeps the form open and retries through the host-bound command", async () => {
  const onSubmit = vi
    .fn()
    .mockRejectedValueOnce(new Error("Send failed"))
    .mockResolvedValueOnce(undefined);
  const component = SupportDialogModel.pipe(
    Component.provide(SendSupport.layerFromSubmit(onSubmit)),
  );
  render(createElement(SupportDialogReact, { config, component }));
  fireEvent.click(screen.getByRole("button", { name: messages.title }));
  const message = await screen.findByRole<HTMLTextAreaElement>("textbox", {
    name: messages.title,
  });
  fireEvent.change(message, { target: { value: "  Please help  " } });
  fireEvent.click(screen.getByRole("button", { name: messages.submit }));
  expect((await screen.findByRole("alert")).textContent).toBe(messages.failed);
  expect(message.value).toBe("  Please help  ");
  fireEvent.click(screen.getByRole("button", { name: messages.submit }));
  expect(
    await screen.findByRole("dialog", { name: messages.success }),
  ).toBeTruthy();
  expect(onSubmit).toHaveBeenCalledTimes(2);
  expect(onSubmit).toHaveBeenLastCalledWith({
    message: "Please help",
    attachments: [],
  });
});
