"use client";

import { useModel } from "@krak-stack/effect-ui-adapter/react";
import { Component } from "effect/ui";
import { Option, Redacted, Schema } from "effect";
import { CheckIcon, ImageIcon, Paperclip, XIcon } from "lucide-react";
import {
  type ReactElement,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { Button } from "../button/react";
import { Dialog } from "../dialog/react";
import { Field } from "../field/react";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import {
  type BoundSupportDialogModel,
  getSupportFormMessages,
  SendSupport,
  SupportDialogModel,
  type SupportFormMessageOverrides,
  type SupportFormMessages,
  SupportMessage,
} from "./index";
import { supportDiagnostics } from "./form";
import {
  screenshotAccept,
  supportMessageLimit,
  supportReplyEmailLimit,
  type SupportFormState,
  SupportProps,
  SupportReplyEmail,
  type SupportRequest,
} from "./schema";
import "./styles.css";

export { getSupportFormMessages, type SupportFormMessages } from "./index";

export type SupportFormProps = {
  /** Extra classes for the form wrapper, page, or dialog popup. */
  className?: string | undefined;
  locale?: string;
  messages?: SupportFormMessageOverrides;
  askForReplyEmail?: boolean;
  defaultReplyEmail?: string;
  supportEmail?: string;
  errorDetails?: string;
  onSubmit: (request: SupportRequest) => void | Promise<void>;
};

const useSupportFormMessages = (
  locale: SupportFormProps["locale"],
  messages: SupportFormProps["messages"],
) => getSupportFormMessages(useKrakstackLocale(locale), messages);

const SupportCheck = () => (
  <span className="krak-support-check-badge">
    <CheckIcon size={24} aria-hidden="true" />
  </span>
);

const SupportConfirmation = ({
  title,
  description,
}: {
  title: string;
  description?: string | undefined;
}) => (
  <div role="status" className="krak-support-confirmation">
    <SupportCheck />
    <h2 className="krak-dialog-title">{title}</h2>
    {description && <p className="krak-dialog-description">{description}</p>}
  </div>
);

export const SupportForm = (props: SupportFormProps) => (
  <SupportWithSubmit {...props} view="form" />
);

export const SupportFormView = ({
  className,
  messages: copy,
  state: { attachments, invalidAttachments, invalidFields, status },
  askForReplyEmail,
  defaultReplyEmail,
  supportEmail,
  showDetails,
  onSubmit,
  onAddScreenshots,
  onRemoveScreenshot,
}: {
  className?: string | undefined;
  messages: SupportFormMessages;
  state: SupportFormState;
  askForReplyEmail?: boolean | undefined;
  defaultReplyEmail?: string | undefined;
  supportEmail?: string | undefined;
  showDetails?: boolean | undefined;
  onSubmit: (fields: FormData) => void;
  onAddScreenshots: (files: readonly File[]) => void;
  onRemoveScreenshot: (index: number) => void;
}) => {
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const directEmail =
    Schema.decodeUnknownOption(SupportReplyEmail)(supportEmail);
  const pending = status === "pending";
  const messageError = invalidFields?.includes("message")
    ? (copy.invalidMessage ?? copy.invalid)
    : undefined;
  const emailError = invalidFields?.includes("replyEmail")
    ? (copy.invalidReplyEmail ?? copy.invalid)
    : undefined;

  return (
    <div
      className={
        className ? `krak-support-form ${className}` : "krak-support-form"
      }
    >
      {status === "success" ? (
        <SupportConfirmation
          title={copy.success}
          description={copy.successDescription}
        />
      ) : (
        <form
          noValidate
          className="krak-support-form"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget));
          }}
          aria-busy={pending}
        >
          <fieldset disabled={pending} className="krak-support-fieldset">
            {askForReplyEmail !== false && (
              <Field
                type="email"
                name="replyEmail"
                label={
                  <>
                    {copy.replyEmail}
                    {askForReplyEmail !== true && copy.optional && (
                      <span className="krak-support-optional">
                        {" "}
                        ({copy.optional})
                      </span>
                    )}
                  </>
                }
                error={emailError}
                autoComplete="email"
                placeholder={copy.replyEmailPlaceholder}
                maxLength={supportReplyEmailLimit}
                defaultValue={defaultReplyEmail}
                required={askForReplyEmail === true}
              />
            )}
            <div className="krak-support-message">
              <Field
                type="textarea"
                label={copy.title}
                hideLabel
                error={messageError}
                name="message"
                rows={8}
                placeholder={copy.placeholder}
                required
                maxLength={supportMessageLimit}
                onPaste={(event) => {
                  const files = Array.from(event.clipboardData.files).filter(
                    ({ type }) => type.startsWith("image/"),
                  );
                  if (!files.length) return;
                  event.preventDefault();
                  onAddScreenshots(files);
                }}
              />
              <input
                ref={fileInput}
                type="file"
                aria-label={copy.attach}
                accept={screenshotAccept}
                multiple
                hidden
                onChange={(event) => {
                  onAddScreenshots(Array.from(event.currentTarget.files ?? []));
                  event.currentTarget.value = "";
                }}
              />
              {attachments.length > 0 && (
                <ul className="krak-support-attachments">
                  {attachments.map((file, index) => (
                    <li key={index} className="krak-support-attachment">
                      <span className="krak-support-attachment-media">
                        <ImageIcon size={14} aria-hidden="true" />
                      </span>
                      <span className="krak-support-filename" title={file.name}>
                        {file.name}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="krak-support-attachment-remove"
                        type="button"
                        aria-label={`${copy.removeAttachment}: ${file.name}`}
                        onClick={() => onRemoveScreenshot(index)}
                      >
                        <XIcon aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              {invalidAttachments && (
                <p role="alert" className="krak-support-alert">
                  {copy.invalidAttachments}
                </p>
              )}
            </div>
            {showDetails && (
              <div className="krak-support-details">
                <input
                  type="checkbox"
                  id={`${id}-include-error-details`}
                  name="includeErrorDetails"
                  defaultChecked
                  disabled={pending}
                />
                <label htmlFor={`${id}-include-error-details`}>
                  {copy.includeErrorDetails}
                </label>
              </div>
            )}
          </fieldset>
          {(status === "failed" ||
            (status === "invalid" && !messageError && !emailError)) && (
            <p role="alert" className="krak-support-alert">
              {status === "invalid" ? copy.invalid : copy.failed}
            </p>
          )}
          <div className="krak-support-actions">
            <Button
              type="button"
              variant="outline"
              className="krak-support-attach"
              size="sm"
              disabled={pending}
              onClick={() => fileInput.current?.click()}
            >
              <Paperclip aria-hidden="true" />
              {copy.attach}
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? copy.pending : copy.submit}
            </Button>
          </div>
        </form>
      )}
      {status !== "success" && directEmail._tag === "Some" && (
        <p className="krak-dialog-description">
          {copy.directEmail}{" "}
          <a
            className="krak-support-link"
            href={`mailto:${encodeURIComponent(directEmail.value).replace(/%40/g, "@")}`}
          >
            {directEmail.value}
          </a>
        </p>
      )}
    </div>
  );
};

export const SupportPage = (props: SupportFormProps) => (
  <SupportWithSubmit {...props} view="page" />
);

export const SupportPageView = ({
  className,
  messages: { title, description },
  children,
}: {
  className?: string | undefined;
  messages: Pick<SupportFormMessages, "title" | "description">;
  children: ReactNode;
}) => {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className={
        className ? `krak-support-page ${className}` : "krak-support-page"
      }
    >
      <header className="krak-support-page-header">
        <h1 id={titleId} className="krak-support-page-title">
          {title}
        </h1>
        {description && (
          <p className="krak-support-page-description">{description}</p>
        )}
      </header>
      {children}
    </section>
  );
};

export type SupportDialogMessages = SupportFormMessages;
export type SupportDialogProps = SupportFormProps & { trigger?: ReactElement };

export const SupportDialog = (props: SupportDialogProps) => (
  <SupportWithSubmit {...props} view="dialog" />
);

const SupportWithSubmit = ({
  className,
  view,
  trigger,
  locale,
  messages,
  askForReplyEmail,
  supportEmail,
  defaultReplyEmail,
  errorDetails,
  onSubmit,
}: SupportDialogProps & { view: "dialog" | "page" | "form" }) => {
  const copy = useSupportFormMessages(locale, messages);
  const [submission] = useState(() => {
    let submit = onSubmit;
    const component = SupportDialogModel.pipe(
      Component.provide(
        SendSupport.layerFromSubmit((request) => submit(request)),
      ),
    );
    return {
      component,
      setSubmit: (next: SupportFormProps["onSubmit"]) => {
        submit = next;
      },
    };
  });
  useLayoutEffect(() => {
    submission.setSubmit(onSubmit);
  }, [onSubmit, submission]);
  return (
    <SupportModelView
      config={SupportProps.make({
        className,
        messages: copy,
        inline: view !== "dialog",
        askForReplyEmail,
        supportEmail,
        defaultReplyEmail:
          defaultReplyEmail === undefined
            ? undefined
            : Redacted.make(defaultReplyEmail),
        errorDetails:
          errorDetails === undefined ? undefined : Redacted.make(errorDetails),
      })}
      component={submission.component}
      view={view}
      trigger={trigger}
    />
  );
};

export const SupportDialogView = ({
  className,
  messages: copy,
  trigger,
  open,
  pending,
  sent,
  onOpenChange,
  children,
}: {
  className?: string | undefined;
  messages: SupportFormMessages;
  trigger?: ReactElement | undefined;
  open: boolean;
  pending: boolean;
  sent: boolean;
  onOpenChange: (open: boolean) => false | void;
  children: ReactNode;
}) => {
  return (
    <Dialog
      className={className}
      open={open}
      onOpenChange={onOpenChange}
      dismissDisabled={pending}
      trigger={trigger}
      triggerLabel={copy.title}
      title={
        sent ? (
          <>
            {copy.success}
            <CheckIcon className="krak-support-check" aria-hidden="true" />
          </>
        ) : (
          copy.title
        )
      }
      description={sent ? copy.successDescription : copy.description}
      headerRole={sent ? "status" : undefined}
      closeLabel={copy.close}
    >
      {!sent && children}
    </Dialog>
  );
};

export const SupportDialogReact = ({
  config,
  component,
}: {
  config: SupportProps;
  component: BoundSupportDialogModel;
}) => (
  <SupportModelView
    config={config}
    component={component}
    view={config.inline ? "page" : "dialog"}
  />
);

const SupportModelView = ({
  config,
  component,
  view,
  trigger,
}: {
  config: SupportProps;
  component: BoundSupportDialogModel;
  view: "dialog" | "page" | "form";
  trigger?: ReactElement | undefined;
}) => {
  const { model, send } = useModel(component, config);
  const { defaultReplyEmail, errorDetails, messages } = config;
  const state = Redacted.value(model.form);
  const form = (
    <SupportFormView
      className={view === "form" ? config.className : undefined}
      messages={messages}
      state={state}
      askForReplyEmail={config.askForReplyEmail}
      defaultReplyEmail={defaultReplyEmail && Redacted.value(defaultReplyEmail)}
      supportEmail={config.supportEmail}
      showDetails={Boolean(
        supportDiagnostics(errorDetails && Redacted.value(errorDetails)),
      )}
      onSubmit={(fields) =>
        send(
          SupportMessage.SubmittedForm({
            fields: Redacted.make({
              message: readTextField(fields, "message") ?? "",
              replyEmail: readTextField(fields, "replyEmail"),
              includeErrorDetails: fields.has("includeErrorDetails"),
            }),
          }),
        )
      }
      onAddScreenshots={(files) =>
        send(SupportMessage.AddedScreenshots({ files: Redacted.make(files) }))
      }
      onRemoveScreenshot={(index) =>
        send(SupportMessage.RemovedScreenshot({ index }))
      }
    />
  );

  if (view === "form") return form;
  if (view === "page")
    return (
      <SupportPageView className={config.className} messages={messages}>
        {form}
      </SupportPageView>
    );

  return (
    <SupportDialogView
      className={config.className}
      messages={messages}
      trigger={trigger}
      open={model.open}
      pending={state.status === "pending"}
      sent={state.status === "success"}
      onOpenChange={(open) =>
        send(
          open
            ? SupportMessage.RequestedOpen()
            : SupportMessage.RequestedClose(),
        )
      }
    >
      {form}
    </SupportDialogView>
  );
};

const decodeTextField = Schema.decodeUnknownOption(Schema.String);
const readTextField = (fields: FormData, name: string) =>
  Option.getOrUndefined(decodeTextField(fields.get(name)));
