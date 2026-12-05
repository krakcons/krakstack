import * as Data from "effect/Data";
import { SecureRandom } from "effect/crypto";
import { Effect, Option, Schema } from "effect";
import { BrowserAnalyticsPreference, BrowserPrivacySignals } from "./schema";

class AnalyticsPreferenceStorageError extends Data.TaggedError(
  "AnalyticsPreferenceStorageError",
)<{
  readonly message: string;
  readonly cause?: unknown;
}> {}

export const ANALYTICS_CONSENT_COOKIE = "krakstack_analytics_consent";
export const ANALYTICS_NOTICE_VERSION = "1";
const changedEvent = "krakstack:analytics-consent";
const lifetime = 180 * 24 * 60 * 60 * 1000;
const cookiePrefix = `${ANALYTICS_CONSENT_COOKIE}=`;

const codec = Schema.StringFromUriComponent.pipe(
  Schema.decodeTo(Schema.fromJsonString(BrowserAnalyticsPreference)),
);
const decodePreference = Schema.decodeOption(codec);
const encodePreference = Schema.encodeSync(codec);
const decodePrivacySignals = Schema.decodeUnknownOption(BrowserPrivacySignals);

const readCookie = (cookie: string) =>
  cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookiePrefix))
    ?.slice(cookiePrefix.length);

export const analyticsPreference = (cookie: string, now = Date.now()) => {
  const value = readCookie(cookie);
  if (!value) return undefined;
  // Cookie values are URI encoded at the browser boundary. Invalid values fail closed.
  const decoded = decodePreference(value);
  if (Option.isNone(decoded)) return undefined;
  const preference = decoded.value;
  return preference.version === ANALYTICS_NOTICE_VERSION &&
    preference.issuedAt <= now &&
    preference.expiresAt > now &&
    preference.expiresAt - preference.issuedAt <= lifetime
    ? preference
    : undefined;
};

/** Server-side check; request headers are opt-out signals, never proof of consent. */
export const hasAnalyticsConsent = (
  cookie: string,
  headers: Readonly<Record<string, string | undefined>> = {},
) =>
  analyticsPreference(cookie)?.choice === "accepted" &&
  headers.dnt !== "1" &&
  headers.dnt !== "yes" &&
  headers["sec-gpc"] !== "1";

export const browserPrivacyEnabled = () => {
  if (globalThis.navigator === undefined) return false;
  const value = decodePrivacySignals(navigator);
  return (
    navigator.doNotTrack === "1" ||
    navigator.doNotTrack === "yes" ||
    (Option.isSome(value) && value.value.globalPrivacyControl === true)
  );
};

const cookieOperation = <A>(operation: () => A) =>
  Effect.try({
    try: operation,
    catch: (cause) =>
      new AnalyticsPreferenceStorageError({
        message: "Analytics preference storage unavailable",
        cause,
      }),
  });

const browserPreference = () =>
  analyticsPreference(
    Effect.runSync(
      cookieOperation(() => globalThis.document?.cookie ?? "").pipe(
        Effect.orElseSucceed(() => ""),
      ),
    ),
  );

let consentGeneration = 0;
let previousSnapshot: string | undefined;

const observeBrowserConsent = () => {
  const blocked = browserPrivacyEnabled();
  const preference = blocked ? undefined : browserPreference();
  const snapshot = blocked
    ? "blocked"
    : preference
      ? `${preference.choice}:${preference.revision}`
      : "pending";
  if (snapshot !== previousSnapshot) {
    consentGeneration++;
    previousSnapshot = snapshot;
  }
  return { preference, snapshot, generation: consentGeneration };
};

export const analyticsConsentSnapshot = () => observeBrowserConsent().snapshot;

export const analyticsAllowed = () =>
  observeBrowserConsent().preference?.choice === "accepted";

/** Document-wide measurements require acceptance before navigation began. */
export const analyticsAcceptedBefore = (timestamp: number) => {
  const { preference } = observeBrowserConsent();
  return preference?.choice === "accepted" && preference.issuedAt <= timestamp;
};

/** A queued event is invalid forever if consent changes before export. */
export const analyticsExportGuard = () => {
  const initial = observeBrowserConsent();
  return () =>
    initial.preference?.choice === "accepted" &&
    observeBrowserConsent().generation === initial.generation;
};

export const saveAnalyticsPreference = (choice: "accepted" | "declined") => {
  const host = globalThis.document;
  if (host === undefined) return false;
  const issuedAt = Date.now();
  const revision = Effect.runSync(
    SecureRandom.SecureRandom.use((random) => random.uuidV7()).pipe(
      Effect.provide(SecureRandom.layerWebCrypto),
    ),
  );
  const value = encodePreference({
    choice,
    revision,
    version: ANALYTICS_NOTICE_VERSION,
    issuedAt,
    expiresAt: issuedAt + lifetime,
  });
  const secure = host.location?.protocol === "https:" ? "; Secure" : "";
  const written = Effect.runSync(
    cookieOperation(() => {
      host.cookie = `${cookiePrefix}${value}; Path=/; Max-Age=${lifetime / 1000}; SameSite=Lax${secure}`;
      return true;
    }).pipe(Effect.orElseSucceed(() => false)),
  );
  if (!written) return false;
  const saved = browserPreference();
  globalThis.dispatchEvent(new Event(changedEvent));
  return saved?.choice === choice && saved.revision === revision;
};

/** Polling covers cross-tab cookie changes, expiry and browser signal changes. */
export const subscribeAnalyticsConsent = (listener: () => void) => {
  let previous = analyticsConsentSnapshot();
  const notify = () => {
    const next = analyticsConsentSnapshot();
    if (next === previous) return;
    previous = next;
    listener();
  };
  const timer = globalThis.setInterval(notify, 1000);
  globalThis.addEventListener(changedEvent, notify);
  globalThis.addEventListener("focus", notify);
  document.addEventListener("visibilitychange", notify);
  return () => {
    globalThis.clearInterval(timer);
    globalThis.removeEventListener(changedEvent, notify);
    globalThis.removeEventListener("focus", notify);
    document.removeEventListener("visibilitychange", notify);
  };
};
