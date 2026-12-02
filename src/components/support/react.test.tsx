// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { Component } from "effect/ui";
import { SendSupport, SupportDialogModel } from "./index";
import { SupportDialog, SupportDialogReact, SupportForm } from "./react";

afterEach(cleanup);

const messages = {
  title: "Help & support",
  description: "Tell us how we can help.",
  replyEmail: "Reply email",
  attach: "Attach screenshots",
  invalidAttachments: "Screenshots could not be added.",
  removeAttachment: "Remove screenshot",
  submit: "Send message",
  pending: "Sending…",
  success: "Request received.",
  close: "Close",
  invalid: "Check the form.",
  invalidMessage: "Enter a message.",
  invalidReplyEmail: "Enter a valid email address.",
  failed: "Could not send your request. Try again.",
};

describe("SupportDialog", () => {
  it("submits from an inline React page through a host-provided command", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const component = SupportDialogModel.pipe(
      Component.provide(SendSupport.layerFromSubmit(onSubmit)),
    );
    render(
      <SupportDialogReact
        config={{ messages, inline: true, askForReplyEmail: false }}
        component={component}
      />,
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

  it("validates the draft, sends only the request fields, and preserves the draft on failure", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("Delivery failed"))
      .mockResolvedValueOnce(undefined);
    render(
      <SupportDialog
        messages={{ en: messages }}
        askForReplyEmail={false}
        onSubmit={onSubmit}
      />,
    );
    const trigger = screen.getByRole("button", { name: messages.title });
    fireEvent.click(trigger);
    const message = await screen.findByRole<HTMLTextAreaElement>("textbox", {
      name: messages.title,
    });
    const send = screen.getByRole("button", { name: messages.submit });
    expect(screen.queryByLabelText(messages.replyEmail)).toBeNull();
    fireEvent.click(send);
    const error = await screen.findByRole("alert");
    expect(error.textContent).toBe(messages.invalidMessage);
    expect(message.getAttribute("aria-invalid")).toBe("true");
    expect(message.getAttribute("aria-describedby")).toBe(error.id);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(message, { target: { value: " Steps to reproduce " } });
    const screenshot = new File(["png"], "screen.png", { type: "image/png" });
    fireEvent.paste(message, { clipboardData: { files: [screenshot] } });
    fireEvent.click(send);
    expect(await screen.findByText(messages.failed)).toBeTruthy();
    expect(onSubmit).toHaveBeenCalledWith({
      message: "Steps to reproduce",
      attachments: [screenshot],
    });
    expect(message.value).toBe(" Steps to reproduce ");
    expect(screen.getByText(screenshot.name)).toBeTruthy();

    fireEvent.click(send);
    expect(
      await screen.findByRole("dialog", {
        name: messages.success,
        description: "We will get back to you as soon as possible.",
      }),
    ).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: messages.close }));
    await waitFor(() =>
      expect(trigger.getAttribute("aria-expanded")).toBe("false"),
    );
    fireEvent.click(trigger);
    expect(
      (
        await screen.findByRole<HTMLTextAreaElement>("textbox", {
          name: messages.title,
        })
      ).value,
    ).toBe("");
    expect(screen.queryByText(screenshot.name)).toBeNull();
  });

  it("shows the inline schema error for an invalid reply email", async () => {
    const onSubmit = vi.fn();
    render(
      <SupportForm
        locale="en"
        messages={{ en: messages }}
        askForReplyEmail
        onSubmit={onSubmit}
      />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: messages.title }), {
      target: { value: "Help please" },
    });
    const email = screen.getByRole("textbox", { name: messages.replyEmail });
    fireEvent.change(email, { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByRole("button", { name: messages.submit }));
    const error = await screen.findByRole("alert");
    expect(error.textContent).toBe(messages.invalidReplyEmail);
    expect(email.getAttribute("aria-invalid")).toBe("true");
    expect(email.getAttribute("aria-describedby")).toBe(error.id);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("collects a reply address when requested and lets users remove screenshots", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <SupportDialog
        messages={{ en: messages }}
        askForReplyEmail
        onSubmit={onSubmit}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: messages.title }));
    const message = await screen.findByRole("textbox", {
      name: messages.title,
    });
    fireEvent.change(message, { target: { value: "Help please" } });
    const picker = screen.getByLabelText(messages.attach);
    const screenshot = new File(["png"], "screen.png", { type: "image/png" });
    const unsupported = new File(["gif"], "screen.gif", { type: "image/gif" });
    fireEvent.change(picker, { target: { files: [screenshot] } });
    const remove = await screen.findByRole("button", {
      name: `${messages.removeAttachment}: screen.png`,
    });
    fireEvent.paste(message, { clipboardData: { files: [unsupported] } });
    expect((await screen.findByRole("alert")).textContent).toBe(
      messages.invalidAttachments,
    );
    fireEvent.click(remove);
    fireEvent.change(screen.getByLabelText(messages.replyEmail), {
      target: { value: "learner@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: messages.submit }));
    expect((await screen.findByRole("status")).textContent).toContain(
      messages.success,
    );
    expect(onSubmit).toHaveBeenCalledWith({
      message: "Help please",
      replyEmail: "learner@example.com",
      attachments: [],
    });
  });
});

describe("SupportForm", () => {
  it("lets the user clear the prefilled email and exclude diagnostics", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <SupportForm
        locale="en"
        defaultReplyEmail="learner@example.com"
        supportEmail="support@krakconsultants.com"
        errorDetails="Reference: abc123"
        onSubmit={onSubmit}
      />,
    );
    const email = screen.getByLabelText<HTMLInputElement>(
      "Reply email (optional)",
    );
    expect(email.value).toBe("learner@example.com");
    expect(
      screen
        .getByRole("link", { name: "support@krakconsultants.com" })
        .getAttribute("href"),
    ).toBe("mailto:support@krakconsultants.com");
    expect(screen.queryByText("Reference: abc123")).toBeNull();
    fireEvent.change(email, { target: { value: "" } });
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Include error details" }),
    );
    fireEvent.change(
      screen.getByRole("textbox", { name: "Tell us how we can help" }),
      {
        target: { value: "Help please" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(onSubmit).toHaveBeenCalledWith({
      message: "Help please",
      attachments: [],
    });
    await screen.findByRole("status");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(
      screen.queryByRole("link", { name: "support@krakconsultants.com" }),
    ).toBeNull();
  });

  it("submits an edited reply address and includes error details by default", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <SupportForm
        locale="en"
        defaultReplyEmail="learner@example.com"
        errorDetails="Reference: abc123"
        onSubmit={onSubmit}
      />,
    );
    fireEvent.change(screen.getByLabelText("Reply email (optional)"), {
      target: { value: "other@example.com" },
    });
    fireEvent.change(
      screen.getByRole("textbox", { name: "Tell us how we can help" }),
      {
        target: { value: "Help please" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(onSubmit).toHaveBeenCalledWith({
      message: "Help please",
      replyEmail: "other@example.com",
      errorDetails: "Reference: abc123",
      attachments: [],
    });
    await screen.findByRole("status");
  });
});
