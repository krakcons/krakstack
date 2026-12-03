import type { ToastMessages, ToastSharedProps } from "./schema";

export const toastPositions = {
  "top-left": "top-4 left-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-4 right-4",
};
export const toastMessages = (
  locale = "en",
  messages?: ToastSharedProps["messages"],
): ToastMessages => {
  const base = locale.split("-")[0] ?? locale;
  return {
    notifications: "Notifications",
    dismiss: base === "fr" ? "Fermer la notification" : "Dismiss notification",
    ...messages?.[base],
    ...messages?.[locale],
  };
};
