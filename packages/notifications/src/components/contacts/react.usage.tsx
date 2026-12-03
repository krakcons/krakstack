import {
  NotificationContacts,
  type NotificationContactsProps,
} from "@krak-stack/notifications/admin/contacts/react";

// Pass the current page, localized messages and protected mutation callbacks.
export const ContactsPage = (props: NotificationContactsProps) => (
  <NotificationContacts {...props} />
);
