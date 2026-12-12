import { SessionDetails } from "@krak-stack/registry/events/session-details/react";
import type { Redacted } from "effect";

export const SessionPageContent = ({
  scopeKey,
  sessionId,
}: {
  scopeKey: Redacted.Redacted<string>;
  sessionId: string;
}) => <SessionDetails scopeKey={scopeKey} sessionId={sessionId} />;
