import { useState } from "react";
import type { Campaign } from "@krak-stack/notifications/admin/schema";
import { NotificationCampaigns } from "@krak-stack/notifications/admin/campaigns/react";
import { sendCampaignMessages } from "@/agent-examples/send/campaign.messages";
import { getLocale } from "@/paraglide/runtime";

export const Preview = () => {
  const [items, setItems] = useState<ReadonlyArray<typeof Campaign.Type>>([]);
  const [selected, setSelected] = useState<string>();
  const update = (id: string, patch: Partial<typeof Campaign.Type>) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };
  return (
    <NotificationCampaigns
      page={{ items, nextCursor: null }}
      selected={items.find(({ id }) => id === selected)}
      messages={sendCampaignMessages(getLocale())}
      onSelect={({ id }) => setSelected(id)}
      onClose={() => setSelected(undefined)}
      onCreate={async (input) => {
        const campaign: typeof Campaign.Type = {
          ...input,
          id: crypto.randomUUID(),
          status: "draft",
          scheduledFor: null,
          snapshotAt: null,
          batchNumber: 0,
          createdAt: new Date(),
        };
        setItems((current) => [...current, campaign]);
        return campaign;
      }}
      onSchedule={async ({ id, scheduledFor }) => {
        update(id, { scheduledFor, status: "scheduled" });
      }}
      onTransition={async ({ id, action }) => {
        update(id, {
          status:
            action === "pause"
              ? "paused"
              : action === "resume"
                ? "scheduled"
                : "cancelled",
        });
      }}
    />
  );
};
