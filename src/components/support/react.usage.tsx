import {
  SupportDialog,
  type SupportFormProps,
} from "@krak-stack/registry/support/react";

export const SupportExample = ({
  onSubmit,
}: Pick<SupportFormProps, "onSubmit">) => <SupportDialog onSubmit={onSubmit} />;
