import type { WebStyle } from "@/lib/theme";

export type DialogProps = {
  open: boolean;
  closeLabel: string;
  dismissDisabled?: boolean | undefined;
  /** Extra classes for the dialog popup. */
  className?: string | undefined;
  style?: WebStyle | undefined;
};

export const dialogCloseIcon = "m18 6-12 12M6 6l12 12";
