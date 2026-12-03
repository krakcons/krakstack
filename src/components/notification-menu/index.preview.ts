import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

const timestamp = "2026-11-11T12:00:00.000Z";
export const notificationExamples = (
  readIds: readonly string[],
  archivedIds: readonly string[],
) =>
  [
    {
      id: "course",
      title: m.notification_menu_preview_course_title(),
      description: m.notification_menu_preview_course_description(),
    },
    {
      id: "collection",
      title: m.notification_menu_preview_collection_title(),
      description: m.notification_menu_preview_collection_description(),
    },
    {
      id: "reminder",
      title: m.notification_menu_preview_reminder_title(),
      description: m.notification_menu_preview_reminder_description(),
    },
    {
      id: "completion",
      title: m.notification_menu_preview_completion_title(),
      description: m.notification_menu_preview_completion_description(),
    },
    {
      id: "export",
      title: m.notification_menu_preview_export_title(),
      description: m.notification_menu_preview_export_description(),
    },
  ].map((item) => ({
    ...item,
    href: `/${getLocale()}/docs/notifications`,
    createdAt: timestamp,
    readAt: readIds.includes(item.id) ? timestamp : null,
    archivedAt: archivedIds.includes(item.id) ? timestamp : null,
  }));
