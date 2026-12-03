import { useId, useLayoutEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  formatCronDraft,
  normalizeCronSpacing,
  type CronExpressionEditorSharedProps,
} from "./schema";
import { formatCronRun, getCronMessages, getCronPreview } from "./index";
import { cn } from "@/lib/utils";
export { CronDraftSchema, formatCronDraft } from "./schema";

export { getCronPreview } from "./index";
export type CronExpressionEditorProps = CronExpressionEditorSharedProps & {
  onValueChange: (value: string) => void;
};
export const CronExpressionEditor = ({
  value,
  onValueChange,
  timeZone,
  referenceTime,
  locale,
  label,
  name,
  disabled,
  className,
  inputClassName,
}: CronExpressionEditorProps) => {
  const id = useId();
  const language = useKrakstackLocale(locale);
  const copy = getCronMessages(language);
  const dates = getCronPreview(value, timeZone, referenceTime);
  const selection = useRef<{
    element: HTMLInputElement;
    position: number;
  } | null>(null);
  useLayoutEffect(() => {
    const pending = selection.current;
    if (!pending) return;
    selection.current = null;
    pending.element.setSelectionRange(pending.position, pending.position);
  });
  const firstRun = dates?.[0];
  return (
    <div
      data-slot="cron-expression-editor"
      className={cn("grid min-w-0 gap-2", className)}
    >
      <label
        data-slot="cron-label"
        htmlFor={id}
        className="text-sm font-medium"
      >
        {label ?? copy.label}
      </label>
      <Input
        data-component="cron-input"
        id={id}
        name={name}
        value={value}
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        placeholder="*/15 9 * * 1-5"
        className={cn("font-mono tracking-wide", inputClassName)}
        aria-invalid={!dates}
        aria-describedby={`${id}-help`}
        onKeyDown={(event) => {
          if (
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey &&
            event.key.length === 1 &&
            !/[\d*/,\- ]/.test(event.key)
          )
            event.preventDefault();
        }}
        onChange={(event) => {
          const raw = event.target.value;
          const cursor = event.target.selectionStart ?? raw.length;
          const next = formatCronDraft(raw, cursor);
          if (next === null) return;
          selection.current = {
            element: event.target,
            position: normalizeCronSpacing(raw.slice(0, cursor)).length,
          };
          onValueChange(next);
        }}
      />
      <p
        data-slot="cron-help"
        id={`${id}-help`}
        className="text-muted-foreground text-xs"
      >
        {copy.help}
      </p>
      {dates && firstRun ? (
        <details
          data-slot="cron-preview"
          className="text-muted-foreground min-w-0 text-xs"
        >
          <summary
            data-slot="cron-summary"
            className="cursor-pointer rounded-sm outline-offset-4"
          >
            <span className="text-foreground font-medium">{copy.next}</span>
            {" · "}
            <time dateTime={firstRun.toISOString()} title={timeZone}>
              {formatCronRun(firstRun, language, timeZone, true)}
            </time>{" "}
            <span>+{dates.length - 1}</span>
          </summary>
          <p className="mt-2 break-all">{timeZone}</p>
          <ol data-slot="cron-runs" className="mt-1 grid gap-1">
            {dates.map((date) => (
              <li key={date.toISOString()}>
                <time dateTime={date.toISOString()}>
                  {formatCronRun(date, language, timeZone)}
                </time>
              </li>
            ))}
          </ol>
        </details>
      ) : (
        <p
          data-slot="cron-error"
          role="status"
          className="text-destructive text-sm"
        >
          {copy.error}
        </p>
      )}
    </div>
  );
};
