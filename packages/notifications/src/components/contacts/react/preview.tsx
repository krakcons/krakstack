import { useState } from "react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import type { Contact } from "@krak-stack/notifications/admin/schema";
import { NotificationContacts } from "@krak-stack/notifications/admin/contacts/react";

export const Preview = () => {
  const locale = getLocale();
  const [items, setItems] = useState<ReadonlyArray<Contact>>([
    {
      id: "019a0000-0000-7000-8000-000000000001",
      email: "reader@example.com",
      name: "Camille",
      locale: "fr",
      emailConsent: "subscribed",
      createdAt: new Date(0),
      updatedAt: new Date(0),
    },
  ]);
  return (
    <NotificationContacts
      page={{ items, nextCursor: null }}
      defaultContactLocale={locale}
      messages={{
        title: m.kraksend_contacts_title(),
        description: m.kraksend_contacts_description(),
        create: m.kraksend_contacts_create(),
        name: m.kraksend_contacts_name(),
        email: m.kraksend_contacts_email(),
        consent: m.kraksend_contacts_consent(),
        unknown: m.kraksend_contacts_unknown(),
        subscribed: m.kraksend_contacts_subscribed(),
        unsubscribed: m.kraksend_contacts_unsubscribed(),
        withdraw: m.kraksend_contacts_withdraw(),
        save: m.kraksend_contacts_save(),
        savingFailed: m.kraksend_contacts_failed(),
        loading: m.kraksend_contacts_loading(),
        empty: m.kraksend_contacts_empty(),
        previous: m.kraksend_contacts_previous(),
        next: m.kraksend_contacts_next(),
      }}
      onCreate={async (input) => {
        const contact: Contact = {
          ...input,
          name: input.name ?? "",
          locale,
          id: crypto.randomUUID(),
          emailConsent: "unknown",
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        setItems((current) => [...current, contact]);
        return contact;
      }}
      onWithdraw={async ({ id }) => {
        setItems((current) =>
          current.map((item) =>
            item.id === id ? { ...item, emailConsent: "unsubscribed" } : item,
          ),
        );
      }}
    />
  );
};
