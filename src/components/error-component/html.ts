import { Effect, Redacted } from "effect";
import { Mount, type View } from "effect/ui";
import { Html } from "effect/ui/html";
import { CircleAlert, RefreshCw } from "lucide";
import { Button, buttonVariants } from "@/components/effectcn/button";
import { inputVariants } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  Check,
  Copy,
  TriangleAlert,
  createLucideIcon,
} from "@/lib/lucide-effect";
import { resolveErrorComponentClasses } from "./classes";
import {
  errorComponentBehaviours,
  errorComponentMessages,
  ErrorComponentMessage as Message,
  errorComponentOptions,
  errorComponentReport,
} from "./index";

const AlertIcon = createLucideIcon(CircleAlert);
const RetryIcon = createLucideIcon(RefreshCw);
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
      const current =
        model.copied && Redacted.value(model.copied.report) === report
          ? model.copied
          : null;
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
              Button(h, {
                props: { type: "button" },
                variant: "link",
                onPress: Message.Copy({ report: Redacted.make(report) }),
              }).children(
                current?.success
                  ? Check(h, { size: 16 })
                  : current?.success === false
                    ? TriangleAlert(h, { size: 16 })
                    : Copy(h, { size: 16 }),
                copy.copy,
              ),
              h.p
                .attr("role", "status")
                .class(current?.success === false ? "text-sm" : "sr-only")
                .children(
                  current
                    ? current.success
                      ? copy.copied
                      : copy.copyFailed
                    : "",
                ),
              current?.success === false &&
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
