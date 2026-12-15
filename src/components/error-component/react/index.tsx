import {
  Link,
  useRouterState,
  type ErrorComponentProps as RouterErrorComponentProps,
} from "@tanstack/react-router";
import { CircleAlert, RefreshCw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Option, Schema } from "effect";
import { HttpClientError, HttpTraceContext } from "effect/http";

import { Button, buttonVariants } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/textarea";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { resolveErrorComponentClasses } from "../classes";
import { errorComponentMessages, errorComponentReport } from "../index";
import type { ErrorComponentSharedProps } from "../schema";
export type {
  ErrorComponentMessages,
  ErrorComponentMessageTranslations,
} from "../schema";
const TraceId = Schema.String.check(
  Schema.isPattern(/^(?!0+$)(?:[a-f0-9]{16}|[a-f0-9]{32})$/i),
).annotate({ identifier: "ErrorTraceId" });
const decodeTraceId = Schema.decodeUnknownOption(TraceId);

const getErrorTraceId = (error: Error): string | undefined => {
  const visited = new Set<Error>();
  let current: unknown = error;
  while (current instanceof Error && !visited.has(current)) {
    visited.add(current);
    if (HttpClientError.isHttpClientError(current)) {
      const traceId = HttpTraceContext.fromHeaders(
        current.request.headers,
      ).pipe(Option.flatMap((span) => decodeTraceId(span.traceId)));
      if (Option.isSome(traceId)) return traceId.value;
    }
    current = current.cause;
  }
  return undefined;
};

export type ErrorComponentProps = RouterErrorComponentProps &
  ErrorComponentSharedProps & {
    renderFeedback?: (errorDetails: string) => ReactNode;
  };

export const ErrorComponent = ({
  classes: classOverrides,
  error,
  locale: localeOverride,
  messages,
  retryable = true,
  className,
  diagnostics,
  renderFeedback,
}: ErrorComponentProps) => {
  const errorComponentClasses = resolveErrorComponentClasses(classOverrides);
  const locale = useKrakstackLocale(localeOverride);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const labels = errorComponentMessages(locale, messages);
  const standardError = error instanceof Error ? error : undefined;
  const errorMessage = standardError?.message.trim() || labels.description;
  const reference =
    diagnostics?.reference ??
    (standardError ? getErrorTraceId(standardError) : undefined);
  const [reportedAt] = useState(() => new Date().toISOString());
  const report = errorComponentReport(
    {
      error: standardError,
      pathname,
      diagnostics: { ...diagnostics, reference },
    },
    labels,
    locale,
    reportedAt,
  );
  const [copyResult, setCopyResult] = useState<{
    report: string;
    status: "copied" | "failed";
  } | null>(null);
  const copyStatus =
    copyResult?.report === report ? copyResult.status : undefined;

  return (
    <main
      className={cn(
        "flex min-h-[60vh] items-center justify-center p-6",
        className,
      )}
    >
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleAlert />
          </EmptyMedia>
          <EmptyTitle>
            <h1>{labels.title}</h1>
          </EmptyTitle>
          <EmptyDescription>{errorMessage}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className={errorComponentClasses.actions}>
            {retryable && (
              <Button onClick={() => window.location.reload()}>
                <RefreshCw data-icon="inline-start" />
                {labels.retry}
              </Button>
            )}
            <Link to="/" className={cn(buttonVariants({ variant: "outline" }))}>
              {labels.home}
            </Link>
            {renderFeedback?.(report)}
          </div>
          <CopyButton
            value={report}
            copyVariant="large"
            locale={locale}
            variant="link"
            messages={{
              [locale]: {
                copy: labels.copy,
                copied: labels.copied,
                copyFailed: labels.copyFailed,
              },
            }}
            onCopied={() => setCopyResult({ report, status: "copied" })}
            onCopyError={() => setCopyResult({ report, status: "failed" })}
          />
          {copyStatus === "failed" && <p>{labels.copyFailed}</p>}
          {copyStatus === "failed" && (
            <Textarea
              aria-label={labels.details}
              readOnly
              value={report}
              rows={10}
              onFocus={(event) => event.currentTarget.select()}
            />
          )}
        </EmptyContent>
      </Empty>
    </main>
  );
};
