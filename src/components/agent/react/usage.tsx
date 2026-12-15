import type {
  AgentState,
  AgentSubmitAction,
} from "@krak-stack/registry/agent/client";
import {
  AgentWidget,
  type AgentWidgetReference,
} from "@krak-stack/registry/agent/react";

export const Assistant = <Resource,>({
  state,
  submit,
  interrupt,
  reset,
  context,
  availableReferences,
}: {
  state: AgentState<Resource>;
  submit: (action: AgentSubmitAction<Resource>) => void;
  interrupt: () => void;
  reset: () => void;
  context?: AgentWidgetReference<Resource>;
  availableReferences: readonly AgentWidgetReference<Resource>[];
}) => (
  <AgentWidget
    state={state}
    context={context}
    availableReferences={availableReferences}
    onSubmit={submit}
    onInterrupt={interrupt}
    onReset={reset}
  />
);
