import {
  NotificationMenu,
  type NotificationMenuProps,
} from "@krak-stack/registry/notification-menu/react";

export const InboxMenu = ({
  notifications,
  onArchive,
  onMarkRead,
  onNavigate,
}: Pick<
  NotificationMenuProps,
  "notifications" | "onArchive" | "onMarkRead" | "onNavigate"
>) => (
  <NotificationMenu
    notifications={notifications}
    onArchive={onArchive}
    onMarkRead={onMarkRead}
    onNavigate={onNavigate}
  />
);
