import type { NotificationMenuClassesOverrides } from "./schema";

export const notificationMenuClasses = {
  popup:
    "max-h-[min(32rem,80svh,var(--available-height))] w-96 max-w-[calc(100vw-1rem)] gap-0 overflow-hidden p-0",
  header: "shrink-0 border-b px-4 py-3",
} as const;

export const notificationRowLayout =
  "w-full min-w-0 px-3 py-4 text-start [overflow-wrap:anywhere] whitespace-normal";
export const notificationArchiveInset = "pe-14";

export const resolveNotificationMenuClasses = (
  overrides?: NotificationMenuClassesOverrides,
) => ({
  ...notificationMenuClasses,
  ...overrides,
});
