"use client";

import { Component } from "effect/ui";
import { AsyncResult } from "effect/reactivity";
import { AuditLogTable } from "@/components/audit-log-table/react";
import { Button } from "@/components/ui/button";
import { useKrakstackLocale } from "@/components/krakstack-provider/react";
import { React } from "@/lib/effect-ui-adapter/react";
import { auditLogBrowserQueryLayer } from "../../../index";
import {
  AuditLogMessage,
  auditLogBehaviours,
  auditLogOptions,
  auditLogTableProps,
  auditLogFeedback,
} from "../index";
import type { AuditLogProps } from "../schema";

export const makeAuditLog = (
  layer: ReturnType<typeof auditLogBrowserQueryLayer>,
) => {
  const model = React.component(auditLogOptions)
    .make(auditLogBehaviours)
    .pipe(Component.provide(layer));
  return function AuditLog({
    onStateChange,
    ...props
  }: AuditLogProps & {
    onStateChange?: (state: NonNullable<AuditLogProps["initialState"]>) => void;
  }) {
    const h = React.useView(model, props, {
      onEmit: ({ state }) => onStateChange?.(state),
    });
    const copy = auditLogFeedback(
      useKrakstackLocale(props.locale),
      props.messages,
    );
    const table = auditLogTableProps(
      props,
      h.model,
      h.queries?.page ?? AsyncResult.initial(),
      copy.error,
    );
    return (
      <div className="flex min-h-0 flex-col gap-2">
        <AuditLogTable
          {...table}
          onStateChange={(state) =>
            h.send(AuditLogMessage.StateChanged({ state }))
          }
        />
        {table.error !== undefined && (
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() => h.send(AuditLogMessage.Retry())}
          >
            {copy.retry}
          </Button>
        )}
      </div>
    );
  };
};

export const AuditLog = makeAuditLog(auditLogBrowserQueryLayer(""));
