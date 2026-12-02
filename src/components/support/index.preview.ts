import { Effect } from "effect";
import type { SupportFormProps } from "./react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";

export const getSupportPreviewProps = (): SupportFormProps => {
  const locale = getLocale();
  return {
    locale,
    supportEmail: "support@krakconsultants.com",
    messages: {
      [locale]: {
        invalidMessage: m.support_invalid_message(),
        invalidReplyEmail: m.support_invalid_reply_email(),
      },
    },
    onSubmit: () => Effect.runPromise(Effect.sleep("600 millis")),
  };
};
