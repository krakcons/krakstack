import { SessionDetails } from "@krak-stack/registry/events/session-details/html";
import type { Html } from "effect/ui/html";
import type { Redacted } from "effect";

// Install eventsBrowserQueryLayer at the app root.
export const sessionPageContent = (
  h: Html.H<never>,
  scopeKey: Redacted.Redacted<string>,
  sessionId: string,
) =>
  SessionDetails(h, {
    props: {
      scopeKey,
      sessionId,
    },
  });
