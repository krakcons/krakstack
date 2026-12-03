import { getLocale } from "@/paraglide/runtime";
import { WebhookDeliveryTable } from "./react";
import { entries } from "./index.preview";

export const Preview = () => (
  <WebhookDeliveryTable
    entries={entries}
    rowCount={entries.length}
    locale={getLocale()}
  />
);
