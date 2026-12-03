import type { Html } from "effect/ui/html";
import {
  NotificationMenu,
  type NotificationItem,
} from "@krak-stack/registry/notification-menu/html";

type HostMessage = {
  readonly _tag: "ReadNotifications" | "ArchiveNotifications";
  readonly ids: readonly string[];
};

// The host supplies only authorized inbox records and refreshes them after mutation.
export const inbox = (
  h: Html.H<HostMessage>,
  notifications: readonly NotificationItem[],
  archivingIds: readonly string[],
) =>
  NotificationMenu(h, {
    props: { notifications, canArchive: true, archivingIds },
    onEmit: {
      OpenChanged: () => undefined,
      MarkRead: ({ ids }: { ids: readonly string[] }): HostMessage => ({
        _tag: "ReadNotifications",
        ids,
      }),
      Archive: ({ ids }: { ids: readonly string[] }): HostMessage => ({
        _tag: "ArchiveNotifications",
        ids,
      }),
    },
  });
