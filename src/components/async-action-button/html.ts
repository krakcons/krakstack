import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Check, LoaderCircle, RotateCcw } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  AsyncActionButtonMessage,
  asyncActionButtonBehaviours,
  asyncActionButtonOptions,
  getAsyncActionButtonFeedback,
  getAsyncActionButtonMessages,
} from "./index";

export { RunAsyncAction } from "./index";
export type { AsyncActionButtonMessages } from "./index";

const props = Schema.Struct({
  ...asyncActionButtonOptions.props.fields,
  label: Schema.String,
  locale: Schema.optionalKey(Schema.String),
  messages: Schema.optionalKey(
    Schema.Record(
      Schema.String,
      Schema.Struct({
        pending: Schema.optionalKey(Schema.String),
        success: Schema.optionalKey(Schema.String),
        retry: Schema.optionalKey(Schema.String),
        error: Schema.optionalKey(Schema.String),
      }),
    ),
  ),
  className: Schema.optionalKey(Schema.String),
  containerClassName: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "AsyncActionButtonHtmlProps" });

export type AsyncActionButtonProps = typeof props.Type;

export const AsyncActionButton = Html.component({
  ...asyncActionButtonOptions,
  props,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...asyncActionButtonBehaviours,
  view: (h, { status }) => {
    const copy = getAsyncActionButtonMessages(
      h.props.locale ?? h.reads.localeConfig?.locale,
      h.props.messages,
    );
    const { label, announcement } = getAsyncActionButtonFeedback(status, copy);
    const pending = status === "pending";
    return h.span
      .class(
        cn(
          "inline-flex min-w-0 flex-col items-start gap-2",
          h.props.containerClassName,
        ),
      )
      .attrs({ "data-slot": "async-action-button", "data-state": status })
      .children(
        Button(h, {
          class: h.props.className,
          props: { type: "button", disabled: pending || h.props.disabled },
          onPress: AsyncActionButtonMessage.Activated(),
        })
          .attr("aria-busy", pending ? "true" : "false")
          .children(
            status === "pending"
              ? LoaderCircle(h, { className: "motion-safe:animate-spin" })
              : status === "success"
                ? Check(h)
                : status === "error"
                  ? RotateCcw(h)
                  : false,
            label ?? h.props.label,
          ),
        h.span
          .attrs({ "data-slot": "async-action-feedback", role: "status" })
          .class(status === "error" ? "text-destructive text-sm" : "sr-only")
          .children(announcement),
      );
  },
});
