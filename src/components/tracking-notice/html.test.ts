// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/dom";
import { Effect } from "effect";
import { BrowserHost } from "effect/ui/html";
import { vi } from "vitest";
import { makeTrackingNotice } from "./html";
import { makePreviewPreferences } from "./index.preview";

it.live(
  "saves a banner choice and shows the updated preference in the dialog",
  () =>
    Effect.scoped(
      Effect.gen(function* () {
        const target = document.body.appendChild(document.createElement("div"));
        vi.stubGlobal("CSS", {
          escape: (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "\\$&"),
        });
        yield* Effect.addFinalizer(() =>
          Effect.promise(async () => {
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
              ),
            );
            target.remove();
            vi.unstubAllGlobals();
          }),
        );
        const preferences = makePreviewPreferences("pending");
        const root = yield* BrowserHost.mountEffect(
          makeTrackingNotice(preferences),
          {},
          target,
          { head: false },
        );
        yield* root.adopted;
        const banner = yield* Effect.promise(() =>
          screen.findByRole("region", { name: "Help us improve this site" }),
        );
        fireEvent.click(
          within(banner).getByRole("button", { name: "Decline analytics" }),
        );
        yield* Effect.promise(() =>
          waitFor(() => expect(banner.isConnected).toBe(false)),
        );
        expect(preferences.getSnapshot()).toBe("declined:preview");
        const trigger = screen.getByRole("button", {
          name: "Analytics preferences",
        });
        trigger.focus();
        fireEvent.click(trigger);
        const dialog = yield* Effect.promise(() => screen.findByRole("dialog"));
        fireEvent.click(
          within(dialog).getByRole("button", { name: "Accept analytics" }),
        );
        yield* Effect.promise(() =>
          waitFor(() => {
            expect(preferences.getSnapshot()).toBe("accepted:preview");
            expect(screen.queryByRole("dialog")).toBeNull();
            expect(document.activeElement).toBe(trigger);
          }),
        );
      }),
    ),
);
