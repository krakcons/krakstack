import { Effect, Redacted } from "effect";
import { Mount, type View } from "effect/ui";
import { Html } from "effect/ui/html";
import { CopyButton } from "@/components/copy-button/html";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { inputVariants } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  CircleAlert as AlertIcon,
  RefreshCw as RetryIcon,
} from "@/lib/lucide-effect";
import { resolveErrorComponentClasses } from "../classes";
import {
  errorComponentBehaviours,
  errorComponentMessages,
  ErrorComponentMessage as Message,
  errorComponentOptions,
  errorComponentReport,
} from "../index";

const SelectReportOnFocus = Mount.make(
  "ErrorComponent/SelectReportOnFocus",
  {},
  (node: HTMLTextAreaElement) => {
    const select = () => node.select();
    return Effect.acquireRelease(
      Effect.sync(() => node.addEventListener("focus", select)),
      () => Effect.sync(() => node.removeEventListener("focus", select)),
    ).pipe(Effect.andThen(Effect.never));
  },
);
export type ErrorComponentProps = typeof errorComponentOptions.props.Type;

/** Hosts supply a safe error summary and own retry and home routing. */
type FeedbackView = (
  h: Html.H<typeof Message.Type>,
  report: string,
) => View.Input<typeof Message.Type, never>;
export const makeErrorComponent = (renderFeedback?: FeedbackView) =>
  Html.component({
    ...errorComponentOptions,
    reads: { locale: krakstackLocaleRead },
  }).make({
    ...errorComponentBehaviours,
    view: (h, model) => {
      const errorComponentClasses = resolveErrorComponentClasses(
        h.props.classes,
      );
      const locale = h.props.locale ?? h.reads.locale?.locale ?? "en";
      const copy = errorComponentMessages(locale, h.props.messages);
      const report = errorComponentReport(
        h.props,
        copy,
        locale,
        model.reportedAt,
      );
      const redactedReport = Redacted.make(report);
      const copyFailed =
        model.failedReport !== null &&
        Redacted.value(model.failedReport) === report;
      return h.main
        .class(
          `flex min-h-[60vh] items-center justify-center p-6 ${h.props.className ?? ""}`,
        )
        .children(
          h.div
            .class(
              "grid w-full max-w-md justify-items-center gap-4 text-center",
            )
            .children(
              AlertIcon(h),
              h.h1.class("text-lg font-semibold").children(copy.title),
              h.p
                .class("text-muted-foreground text-sm")
                .children(h.props.error?.message?.trim() || copy.description),
              h.div.class(errorComponentClasses.actions).children(
                h.props.retryable !== false &&
                  Button(h, {
                    props: { type: "button" },
                    onPress: Message.Retry(),
                  }).children(RetryIcon(h, { size: 16 }), copy.retry),
                h.a
                  .class(buttonVariants({ variant: "outline" }))
                  .attr("href", h.props.homeHref ?? "/")
                  .children(copy.home),
                renderFeedback?.(h, report),
              ),
              CopyButton(h, {
                props: {
                  value: redactedReport,
                  copyVariant: "large",
                  variant: "link",
                  className: "text-primary",
                  locale,
                  messages: {
                    [locale]: {
                      copy: copy.copy,
                      copied: copy.copied,
                      copyFailed: copy.copyFailed,
                    },
                  },
                },
                onEmit: {
                  Copied: () => Message.Copied(),
                  CopyFailed: () =>
                    Message.CopyFailed({ report: redactedReport }),
                },
              }),
              copyFailed && h.p.class("text-sm").children(copy.copyFailed),
              copyFailed &&
                h.textarea
                  .class(inputVariants({ class: "h-auto min-h-16 py-2" }))
                  .onMount(SelectReportOnFocus({}))
                  .attrs({
                    "aria-label": copy.details,
                    readonly: "",
                    rows: "10",
                  })
                  .value(report),
            ),
        );
    },
  });

export const ErrorComponent = makeErrorComponent();
