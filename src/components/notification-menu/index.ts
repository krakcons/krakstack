import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import {
  NotificationMenuHtmlPropsSchema,
  NotificationMenuTab,
  type NotificationRecord,
} from "./schema";

const defaultMessages = {
  en: {
    archive: "Archive",
    archiveAll: "Archive all",
    archiveItem: (title: string) => `Archive ${title}`,
    archived: "Archived",
    emptyArchiveDescription: "Notifications you archive will appear here.",
    emptyArchiveTitle: "No archived notifications",
    emptyInboxDescription: "You are all caught up.",
    emptyInboxTitle: "No new notifications",
    errorDescription: "Refresh the page and try again.",
    errorTitle: "Notifications could not be loaded",
    inbox: "Inbox",
    loading: "Loading notifications",
    notifications: "Notifications",
    unread: (count: number) =>
      `${count} unread ${count === 1 ? "notification" : "notifications"}`,
  },
  fr: {
    archive: "Archiver",
    archiveAll: "Tout archiver",
    archiveItem: (title: string) => `Archiver ${title}`,
    archived: "Archivées",
    emptyArchiveDescription:
      "Les notifications que vous archivez apparaîtront ici.",
    emptyArchiveTitle: "Aucune notification archivée",
    emptyInboxDescription: "Vous êtes à jour.",
    emptyInboxTitle: "Aucune nouvelle notification",
    errorDescription: "Actualisez la page et réessayez.",
    errorTitle: "Impossible de charger les notifications",
    inbox: "Boîte de réception",
    loading: "Chargement des notifications",
    notifications: "Notifications",
    unread: (count: number) =>
      `${count} notification${count === 1 ? "" : "s"} non lue${count === 1 ? "" : "s"}`,
  },
};
export type NotificationMenuMessages = typeof defaultMessages.en;
export type NotificationMenuMessageTranslations = Partial<
  Record<string, Partial<NotificationMenuMessages>>
>;
export const notificationMenuMessages = (
  locale = "en",
  translations?: NotificationMenuMessageTranslations,
): NotificationMenuMessages => {
  const base = locale.split("-")[0] ?? locale;
  return {
    ...(base === "fr" ? defaultMessages.fr : defaultMessages.en),
    ...translations?.[base],
    ...translations?.[locale],
  };
};
export const groupNotifications = <T extends NotificationRecord>(
  notifications: readonly T[],
) => {
  const inbox = notifications.filter(({ archivedAt }) => !archivedAt);
  const archive = notifications.filter(({ archivedAt }) => archivedAt);
  const unreadIds = inbox.filter(({ readAt }) => !readAt).map(({ id }) => id);
  return { inbox, archive, unreadIds };
};
export const formatNotificationDate = (
  value: Date | string | undefined,
  locale: string,
) => {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};
const Ids = Schema.Array(Schema.String);
export const NotificationMenuMessage = UiSchema.TaggedEnum({
  Open: { open: Schema.Boolean },
  Tab: { tab: NotificationMenuTab },
  Archive: { ids: Ids },
});
export const NotificationMenuEvents = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  MarkRead: { ids: Ids },
  Archive: { ids: Ids },
});
export const notificationMenuOptions = {
  name: "NotificationMenu",
  props: NotificationMenuHtmlPropsSchema,
  model: Schema.Struct({ open: Schema.Boolean, tab: NotificationMenuTab }),
  message: NotificationMenuMessage,
  events: NotificationMenuEvents,
  restore: false,
} as const;
type Model = typeof notificationMenuOptions.model.Type;
type Message = typeof NotificationMenuMessage.Type;
type Events = typeof NotificationMenuEvents.Type;
type Props = typeof NotificationMenuHtmlPropsSchema.Type;

const update: (
  context: Component.Update<Model, Message, Events, Props>,
  message: Message,
) => Model | Component.Step<Model, Message, Events> = Component.define(
  notificationMenuOptions,
).update({
  Open: ($, { open }) => {
    const { unreadIds } = groupNotifications($.props.notifications);
    const next = $.evolve($.props.open === undefined ? { open } : {}).emit(
      NotificationMenuEvents.OpenChanged({ open }),
    );
    return open && $.props.markReadOnOpen !== false && unreadIds.length
      ? next.emit(NotificationMenuEvents.MarkRead({ ids: unreadIds }))
      : next;
  },
  Tab: ($, { tab }) => $.evolve({ tab }),
  Archive: ($, { ids }) => {
    const inbox = groupNotifications($.props.notifications).inbox;
    const eligible = inbox
      .map(({ id }) => id)
      .filter((id) => ids.includes(id) && !$.props.archivingIds?.includes(id));
    return $.props.canArchive && eligible.length
      ? $.emit(NotificationMenuEvents.Archive({ ids: eligible }))
      : $.model;
  },
});

export const notificationMenuBehaviours = {
  init: ({ props }: { props: Props }): Model => ({
    open: props.defaultOpen ?? false,
    tab: "inbox",
  }),
  update,
};
