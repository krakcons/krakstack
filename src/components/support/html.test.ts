// @vitest-environment jsdom
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { Locator } from "effect/ui/testing";
import { it } from "@effect/vitest";
import { Effect } from "effect";
import { ObserveScreenshotPaste, SupportPage } from "./html";
import { SupportProps } from "./schema";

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
  invalid: "Check the form",
  invalidMessage: "Enter a message",
  failed: "Try again",
};
const config = SupportProps.make({ messages, askForReplyEmail: false });

it.effect("submits the labeled HTML field and shows its validation error", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(SupportPage, config);
    const field = HtmlLocator.role("textbox", { name: messages.title });
    scene
      .expectMount(field, ObserveScreenshotPaste())
      .submit(field)
      .expect(Locator.attr("aria-invalid", "true"))
      .toExist()
      .expect(Locator.text(messages.invalidMessage))
      .toExist();
  }),
);
