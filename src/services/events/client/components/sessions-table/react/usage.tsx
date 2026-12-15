import { SessionsTable } from "@krak-stack/registry/events/sessions-table/react";
import type { Redacted } from "effect";

export const SessionList = ({
  scopeKey,
  openSession,
}: {
  scopeKey: Redacted.Redacted<string>;
  openSession: (sessionId: string) => void;
}) => <SessionsTable scopeKey={scopeKey} onOpenSession={openSession} />;
