import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { type ReactElement, type ReactNode } from "react";
import { Button } from "../button/index.react";
import {
  defaultDialogStyles,
  dialogCloseIcon,
  dialogCloseStyles,
  type DialogProps,
} from "./index";
import "./motion.css";

export const Dialog = ({
  open,
  closeLabel,
  closeStyle = "icon",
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
  const icon = closeStyle === "icon";
  const close = (
    <BaseDialog.Close
      render={
        <Button
          variant={icon ? "ghost" : "outline"}
          size={icon ? "icon-sm" : "default"}
          style={dialogCloseStyles[closeStyle]}
          aria-label={icon ? closeLabel : undefined}
          disabled={dismissDisabled}
          autoFocus={!icon}
        />
      }
    >
      {icon ? (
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
      ) : (
        closeLabel
      )}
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
            <div
              role={headerRole}
              style={
                icon
                  ? { ...styles.header, paddingInlineEnd: "2rem" }
                  : styles.header
              }
            >
              <BaseDialog.Title style={styles.title}>{title}</BaseDialog.Title>
              {description && (
                <BaseDialog.Description style={styles.description}>
                  {description}
                </BaseDialog.Description>
              )}
            </div>
            {icon && close}
            {children}
            {!icon && close}
          </BaseDialog.Popup>
        </div>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
};
