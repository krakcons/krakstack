import { useBlocker } from "@tanstack/react-router";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";

import type { UnsavedChangesGuardProps } from "../schema";
import {
  shouldBlockNavigation,
  shouldProtectBeforeUnload,
  unsavedChangesGuardMessages,
} from "../index";

export type {
  UnsavedChangesGuardProps,
  UnsavedChangesGuardMessages,
} from "../schema";

/** Mount once per editing route, inside a TanStack Router provider. */
export const UnsavedChangesGuard = ({
  dirty,
  enabled = true,
  protectBeforeUnload = true,
  locale: override,
  messages,
  className,
}: UnsavedChangesGuardProps) => {
  const locale = useKrakstackLocale(override);
  const copy = unsavedChangesGuardMessages(locale, messages);
  const blocker = useBlocker({
    shouldBlockFn: () => shouldBlockNavigation({ dirty, enabled }),
    enableBeforeUnload: shouldProtectBeforeUnload({
      dirty,
      enabled,
      protectBeforeUnload,
    }),
    withResolver: true,
  });
  return (
    <AlertDialog
      open={blocker.status === "blocked"}
      onOpenChange={(open) => {
        if (!open) blocker.reset?.();
      }}
    >
      <AlertDialogContent
        data-component="unsaved-changes-guard"
        className={className}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.title}</AlertDialogTitle>
          <AlertDialogDescription>{copy.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel type="button">{copy.stay}</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            onClick={() => blocker.proceed?.()}
          >
            {copy.leave}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
