import type { TrackingNoticePreferenceStore } from "./index";

export const makePreviewPreferences = (
  initial = "declined:preview",
): TrackingNoticePreferenceStore => {
  let snapshot = initial;
  const listeners = new Set<() => void>();
  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
    save: (choice) => {
      snapshot = `${choice}:preview`;
      listeners.forEach((listener) => listener());
      return true;
    },
  };
};
