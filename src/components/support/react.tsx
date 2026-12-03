"use client";

import { useModel } from "@/lib/effect-ui-adapter/use-model";
import { Component } from "effect/ui";
import { Option, Redacted, Schema } from "effect";
import { Check, Image, Paperclip, X } from "lucide-react";
import {
  type ReactElement,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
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
  type SupportClassOverrides,
  type SupportFormState,
  SupportProps,
  SupportReplyEmail,
  type SupportRequest,
} from "./schema";
import { resolveSupportClasses } from "./classes";

export { getSupportFormMessages, type SupportFormMessages } from "./index";
export type { SupportClassOverrides } from "./schema";
export * from "./multipart";
export {
  SupportReplyEmail,
  SupportRequestSchema,
  type SupportRequest,
} from "./schema";

export type SupportFormProps = Omit<
  SupportProps,
  "inline" | "messages" | "defaultReplyEmail" | "errorDetails"
> & {
  messages?: SupportFormMessageOverrides;
  defaultReplyEmail?: string;
  errorDetails?: string;
  onSubmit: (request: SupportRequest) => void | Promise<void>;
};

const useSupportFormMessages = (
  locale: SupportFormProps["locale"],
  messages: SupportFormProps["messages"],
) => getSupportFormMessages(useKrakstackLocale(locale), messages);

const SupportConfirmation = ({
  title,
  description,
  classes,
}: {
  title: string;
  description?: string | undefined;
  classes: ReturnType<typeof resolveSupportClasses>;
}) => (
  <div role="status" className={classes.confirmation}>
    <span className={classes.checkBadge}>
      <Check size={24} aria-hidden="true" />
    </span>
    <h2 className={classes.statusTitle}>{title}</h2>
    {description && <p className={classes.description}>{description}</p>}
  </div>
);

export const SupportForm = (props: SupportFormProps) => (
  <SupportWithSubmit {...props} view="form" />
);

export const SupportFormView = ({
  className,
  classes: classOverrides,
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
  classes?: SupportClassOverrides | undefined;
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
  const classes = resolveSupportClasses(classOverrides);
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
    <div className={cn(classes.form, className)}>
      {status === "success" ? (
        <SupportConfirmation
          title={copy.success}
          description={copy.successDescription}
          classes={classes}
        />
      ) : (
        <form
          noValidate
          className={classes.form}
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget));
          }}
          aria-busy={pending}
        >
          <fieldset disabled={pending} className={classes.fieldset}>
            {askForReplyEmail !== false && (
              <Field>
                <FieldLabel
                  className={classes.closeAction}
                  htmlFor={`${id}-email`}
                >
                  {copy.replyEmail}
                  {askForReplyEmail !== true && copy.optional && (
                    <span className={classes.optional}> ({copy.optional})</span>
                  )}
                </FieldLabel>
                <Input
                  id={`${id}-email`}
                  type="email"
                  name="replyEmail"
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={
                    emailError ? `${id}-email-error` : undefined
                  }
                  autoComplete="email"
                  placeholder={copy.replyEmailPlaceholder}
                  maxLength={supportReplyEmailLimit}
                  defaultValue={defaultReplyEmail}
                  required={askForReplyEmail === true}
                />
                <FieldError id={`${id}-email-error`}>{emailError}</FieldError>
              </Field>
            )}
            <div className={classes.message}>
              <Field>
                <Textarea
                  aria-label={copy.title}
                  aria-invalid={messageError ? true : undefined}
                  aria-describedby={
                    messageError ? `${id}-message-error` : undefined
                  }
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
                <FieldError id={`${id}-message-error`}>
                  {messageError}
                </FieldError>
              </Field>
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
                <ul className={classes.attachments}>
                  {attachments.map((file, index) => (
                    <li key={index} className={classes.attachment}>
                      <span className={classes.attachmentMedia}>
                        <Image size={14} aria-hidden="true" />
                      </span>
                      <span className={classes.filename} title={file.name}>
                        {file.name}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="size-6"
                        type="button"
                        aria-label={`${copy.removeAttachment}: ${file.name}`}
                        onClick={() => onRemoveScreenshot(index)}
                      >
                        <X size={16} aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              {invalidAttachments && (
                <p role="alert" className={classes.alert}>
                  {copy.invalidAttachments}
                </p>
              )}
            </div>
            {showDetails && (
              <div className={classes.details}>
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
            <p role="alert" className={classes.alert}>
              {status === "invalid" ? copy.invalid : copy.failed}
            </p>
          )}
          <div className={classes.actions}>
            <Button
              type="button"
              variant="outline"
              className={classes.attach}
              size="sm"
              disabled={pending}
              onClick={() => fileInput.current?.click()}
            >
              <Paperclip size={16} aria-hidden="true" />
              {copy.attach}
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? copy.pending : copy.submit}
            </Button>
          </div>
        </form>
      )}
      {status !== "success" && directEmail._tag === "Some" && (
        <p className={classes.description}>
          {copy.directEmail}{" "}
          <a
            className={classes.link}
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
  classes: classOverrides,
  messages: { title, description },
  children,
}: {
  className?: string | undefined;
  classes?: SupportClassOverrides | undefined;
  messages: Pick<SupportFormMessages, "title" | "description">;
  children: ReactNode;
}) => {
  const classes = resolveSupportClasses(classOverrides);
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cn(classes.page, className)}>
      <header className={classes.pageHeader}>
        <h1 id={titleId} className={classes.pageTitle}>
          {title}
        </h1>
        {description && (
          <p className={classes.pageDescription}>{description}</p>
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
  classes,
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
        classes,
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
  classes,
  messages: copy,
  trigger,
  open,
  pending,
  sent,
  onOpenChange,
  children,
}: {
  className?: string | undefined;
  classes?: SupportClassOverrides | undefined;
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
      open={open}
      onOpenChange={(next, event) => {
        if ((!next && pending) || onOpenChange(next) === false) event.cancel();
      }}
    >
      <DialogTrigger
        render={trigger ?? <Button variant="outline">{copy.title}</Button>}
      />
      <DialogContent className={className} showCloseButton={false}>
        <DialogHeader role={sent ? "status" : undefined}>
          <DialogTitle className={resolveSupportClasses(classes).dialogTitle}>
            {sent ? copy.success : copy.title}
            {sent && <Check size={16} aria-hidden="true" />}
          </DialogTitle>
          {(sent ? copy.successDescription : copy.description) && (
            <DialogDescription>
              {sent ? copy.successDescription : copy.description}
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogClose
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute end-4 top-4"
              disabled={pending}
              aria-label={copy.close}
            />
          }
        >
          <X size={16} aria-hidden="true" />
        </DialogClose>
        {!sent && children}
      </DialogContent>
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
  const { defaultReplyEmail, errorDetails } = config;
  const messages = config.messages ?? getSupportFormMessages(config.locale);
  const state = Redacted.value(model.form);
  const form = (
    <SupportFormView
      className={view === "form" ? config.className : undefined}
      classes={config.classes}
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
      <SupportPageView
        className={config.className}
        classes={config.classes}
        messages={messages}
      >
        {form}
      </SupportPageView>
    );

  return (
    <SupportDialogView
      className={config.className}
      classes={config.classes}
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
