import { AsyncActionButton } from "@krak-stack/registry/async-action-button/react";

export const SaveButton = ({
  saveChanges,
}: {
  saveChanges: () => Promise<void>;
}) => (
  <AsyncActionButton onAction={saveChanges}>Save changes</AsyncActionButton>
);
