import { Hint } from "@krak-stack/registry/hint/react";

export const SummaryField = () => (
  <Hint content="Keep the summary to one sentence." triggerLabel="Summary help">
    {({ descriptionId }) => (
      <label>
        Summary
        <input aria-describedby={descriptionId} />
      </label>
    )}
  </Hint>
);
