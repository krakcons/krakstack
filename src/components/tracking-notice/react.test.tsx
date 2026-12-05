// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { afterEach, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { TrackingNotice, type TrackingNoticeMessages } from "./react";
import { makePreviewPreferences } from "./index.preview";
import { KrakstackProvider } from "@/components/ui/krakstack-provider";
import {
  ANALYTICS_CONSENT_COOKIE,
  analyticsAllowed,
  analyticsPreference,
} from "@/services/opentelemetry/consent";

const messages: TrackingNoticeMessages = {
  preferences: "Preferences",
  title: "Analytics",
  description: "Details",
  learnMore: "Learn more",
  details: "How analytics works",
  essential: "Diagnostics",
  privacy: "Policy",
  accept: "Accept",
  decline: "Decline",
  close: "Close",
  blocked: "Blocked",
  accepted: "Accepted",
  declined: "Declined",
  pending: "Pending",
  error: "Cannot save",
};
afterEach(() => {
  cleanup();
  document.cookie = `${ANALYTICS_CONSENT_COOKIE}=; Max-Age=0; Path=/`;
});

describe("tracking notice", () => {
  it("works with default copy and lets applications override individual messages", async () => {
    render(<TrackingNotice messages={{ title: "Your choice" }} />);
    expect(
      await screen.findByRole("region", { name: "Your choice" }),
    ).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Accept analytics" }),
    ).toBeDefined();
  });
  it("uses the shared locale and supports an explicit locale override", async () => {
    const view = render(
      <KrakstackProvider locale="fr-CA">
        <TrackingNotice />
      </KrakstackProvider>,
    );
    expect(
      await screen.findByRole("button", { name: "En savoir plus" }),
    ).toBeDefined();
    view.rerender(
      <KrakstackProvider locale="fr-CA">
        <TrackingNotice locale="en" />
      </KrakstackProvider>,
    );
    expect(screen.getByRole("button", { name: "Learn more" })).toBeDefined();
  });
  it("supports a custom learn-more link while keeping preferences available", async () => {
    render(
      <TrackingNotice
        messages={messages}
        privacyHref="https://example.com/privacy"
      />,
    );
    expect(
      (await screen.findByRole("link", { name: "Learn more" })).getAttribute(
        "href",
      ),
    ).toBe("https://example.com/privacy");
    expect(screen.queryByRole("button", { name: "Learn more" })).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Preferences" }));
    expect(screen.getByRole("dialog")).toBeDefined();
    expect(
      screen.getByRole("link", { name: "Policy" }).getAttribute("href"),
    ).toBe("https://example.com/privacy");
    expect(analyticsAllowed()).toBe(false);
  });
  it("opens details without changing consent", async () => {
    render(<TrackingNotice messages={messages} />);
    fireEvent.click(await screen.findByRole("button", { name: "Learn more" }));
    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.queryByRole("link", { name: "Policy" })).toBeNull();
    expect(analyticsAllowed()).toBe(false);
  });
  it("dismisses without granting consent and allows acceptance and withdrawal through preferences", async () => {
    render(<TrackingNotice messages={messages} privacyHref="/privacy" />);
    expect(analyticsAllowed()).toBe(false);
    fireEvent.click(await screen.findByRole("button", { name: "Close" }));
    expect(analyticsAllowed()).toBe(false);
    expect(screen.queryByRole("region", { name: "Analytics" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Preferences" }));
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(analyticsAllowed()).toBe(true));
    fireEvent.click(await screen.findByRole("button", { name: "Preferences" }));
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    await waitFor(() => expect(analyticsAllowed()).toBe(false));
  });
  it("remembers refusal instead of repeatedly showing the initial notice", async () => {
    const view = render(
      <TrackingNotice messages={messages} privacyHref="/privacy" />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Decline" }));
    await waitFor(() =>
      expect(analyticsPreference(document.cookie)?.choice).toBe("declined"),
    );
    view.unmount();
    render(<TrackingNotice messages={messages} privacyHref="/privacy" />);
    expect(screen.queryByRole("region", { name: "Analytics" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Preferences" }));
    expect(await screen.findByText("Declined")).toBeDefined();
    expect(analyticsAllowed()).toBe(false);
  });

  it("reflects external consent changes and unsubscribes on unmount", async () => {
    const store = makePreviewPreferences("pending");
    const release = vi.fn();
    const preferences = {
      ...store,
      subscribe: (listener: () => void) => {
        const unsubscribe = store.subscribe(listener);
        return () => {
          unsubscribe();
          release();
        };
      },
    };
    const view = render(
      <TrackingNotice messages={messages} preferences={preferences} />,
    );
    await screen.findByRole("region", { name: "Analytics" });

    store.save("declined");
    await waitFor(() =>
      expect(screen.queryByRole("region", { name: "Analytics" })).toBeNull(),
    );

    view.unmount();
    await waitFor(() => expect(release).toHaveBeenCalledTimes(1));
  });

  it("keeps the dialog open and saves to the replacement preference store", async () => {
    const original = makePreviewPreferences("pending");
    const replacement = makePreviewPreferences("declined:preview");
    const view = render(
      <TrackingNotice messages={messages} preferences={original} />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Learn more" }));

    view.rerender(
      <TrackingNotice messages={messages} preferences={replacement} />,
    );
    expect(await screen.findByText("Declined")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() =>
      expect(replacement.getSnapshot()).toBe("accepted:preview"),
    );
    expect(original.getSnapshot()).toBe("pending");
  });
});
