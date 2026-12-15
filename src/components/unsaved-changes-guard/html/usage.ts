import type { Html } from "effect/ui/html";
import {
  UnsavedChangesGuard,
  shouldBlockNavigation,
} from "@krak-stack/registry/unsaved-changes-guard/html";

// In your router adapter, suspend navigation if shouldBlockNavigation(props)
// is true. Keep the router resolver outside the model, indexed by transitionId.
export const shouldSuspend = shouldBlockNavigation;

type Message = {
  readonly _tag: "CancelNavigation" | "ResumeNavigation";
  readonly transitionId: string;
};
export const guard = (
  h: Html.H<Message>,
  props: {
    dirty: boolean;
    transitionId?: string;
  },
) =>
  UnsavedChangesGuard(h, {
    props,
    onEmit: {
      Stay: ({ transitionId }: { transitionId: string }): Message => ({
        _tag: "CancelNavigation",
        transitionId,
      }),
      Proceed: ({ transitionId }: { transitionId: string }): Message => ({
        _tag: "ResumeNavigation",
        transitionId,
      }),
    },
  });
// In the host update, consume a matching resolver exactly once, clear
// transitionId, and resume or cancel. Resume must bypass that same blocker.
