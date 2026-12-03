import type { DangerConfirmationProps } from "@krak-stack/registry/danger-confirmation/react";
import { DangerConfirmation } from "@krak-stack/registry/danger-confirmation/react";

export const ConfirmationExample = ({
  open,
  onOpenChange,
  title,
  description,
  confirmation,
  onConfirm,
}: DangerConfirmationProps) => (
  <DangerConfirmation
    open={open}
    onOpenChange={onOpenChange}
    title={title}
    description={description}
    {...(confirmation === undefined ? {} : { confirmation })}
    onConfirm={onConfirm}
  />
);
