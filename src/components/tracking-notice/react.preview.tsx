import { useState } from "react";
import { TrackingNotice, type TrackingNoticePreferenceStore } from "./react";

export const Preview = () => {
  const [preferences] = useState<TrackingNoticePreferenceStore>(() => {
    let snapshot = "declined:preview";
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
  });
  return <TrackingNotice preferences={preferences} />;
};
