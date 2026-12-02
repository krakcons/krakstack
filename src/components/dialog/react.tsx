import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { type ReactElement, type ReactNode } from "react";
import { Button } from "../button/react";
import { dialogCloseIcon, type DialogProps } from "./index";
import "./styles.css";

export const Dialog = ({
  open,
  closeLabel,
  dismissDisabled,
  className,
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
  const close = (
    <BaseDialog.Close
      render={
        <Button
          variant="ghost"
          size="icon-sm"
          className="krak-dialog-close"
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
          className="krak-dialog-backdrop"
        />
        <div className="krak-dialog-viewport">
          <BaseDialog.Popup
            data-krak-dialog="popup"
            className={
              className ? `krak-dialog-popup ${className}` : "krak-dialog-popup"
            }
            style={style}
          >
            <div role={headerRole} className="krak-dialog-header">
              <BaseDialog.Title className="krak-dialog-title">
                {title}
              </BaseDialog.Title>
              {description && (
                <BaseDialog.Description className="krak-dialog-description">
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
