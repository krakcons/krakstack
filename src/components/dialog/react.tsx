import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { type ReactElement, type ReactNode } from "react";
import { Button } from "../button/react";
import {
  defaultDialogStyles,
  dialogCloseIcon,
  dialogCloseStyle,
  type DialogProps,
} from "./index";
import "./motion.css";

export const Dialog = ({
  open,
  closeLabel,
  dismissDisabled,
  style,
  trigger,
  triggerLabel,
  title,
  description,
  headerRole,
  onOpenChange,
  children,
}: DialogProps & {
  trigger?: ReactElement | undefined;
  triggerLabel: string;
  title: ReactNode;
  description?: ReactNode;
  headerRole?: "status" | undefined;
  onOpenChange: (open: boolean) => false | void;
  children?: ReactNode;
}) => {
  const styles = defaultDialogStyles;
  const close = (
    <BaseDialog.Close
      render={
        <Button
          variant="ghost"
          size="icon-sm"
          style={dialogCloseStyle}
          aria-label={closeLabel}
          disabled={dismissDisabled}
        />
      }
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={dialogCloseIcon} />
      </svg>
    </BaseDialog.Close>
  );

  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next, event) => {
        if ((!next && dismissDisabled) || onOpenChange(next) === false)
          event.cancel();
      }}
    >
      <BaseDialog.Trigger
        render={trigger ?? <Button variant="outline">{triggerLabel}</Button>}
      />
      <BaseDialog.Portal>
        <BaseDialog.Backdrop
          data-krak-dialog="backdrop"
          style={styles.backdrop}
        />
        <div style={styles.viewport}>
          <BaseDialog.Popup
            data-krak-dialog="popup"
            style={{ ...styles.popup, ...style }}
          >
            <div role={headerRole} style={styles.header}>
              <BaseDialog.Title style={styles.title}>{title}</BaseDialog.Title>
              {description && (
                <BaseDialog.Description style={styles.description}>
                  {description}
                </BaseDialog.Description>
              )}
            </div>
            {close}
            {children}
          </BaseDialog.Popup>
        </div>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
};
