"use client";

import { useModel } from "@krak-stack/effect-ui-adapter/react";
import { theme } from "../../lib/theme";
import { Redacted, Schema } from "effect";
import { CheckIcon, ImageIcon, Paperclip, XIcon } from "lucide-react";
import {
  type ReactElement,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";

import { Button } from "../button/index.react";
import { Dialog } from "../dialog/index.react";
import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
import { type BoundSupportDialogModel, SupportMessage } from "./index";
import {
  addSupportAttachments,
  beginSupportSubmission,
  emptySupportForm,
  finishSupportSubmission,
  removeSupportAttachment,
  supportDiagnostics,
} from "./form";
import {
  screenshotAccept,
  defaultSupportStyles as styles,
  supportMessageLimit,
  supportReplyEmailLimit,
  type SupportFormState,
  type SupportProps,
  SupportReplyEmail,
  type SupportRequest,
} from "./schema";

export type SupportFormMessages = {
  title: string;
  description?: string | undefined;
  placeholder?: string | undefined;
  replyEmail: string;
  replyEmailPlaceholder?: string | undefined;
  attach: string;
  invalidAttachments: string;
  removeAttachment: string;
  submit: string;
  pending: string;
  success: string;
  successDescription?: string | undefined;
  close: string;
  invalid: string;
  failed: string;
  includeErrorDetails?: string | undefined;
  optional?: string | undefined;
  directEmail?: string | undefined;
};

export type SupportFormProps = {
  locale?: string;
  messages?: Partial<Record<string, Partial<SupportFormMessages>>>;
  askForReplyEmail?: boolean;
  defaultReplyEmail?: string;
  supportEmail?: string;
  errorDetails?: string;
  onSubmit: (request: SupportRequest) => void | Promise<void>;
};

const labels = {
  en: {
    title: "Tell us how we can help",
    description:
      "Share any details that will help us answer your question or understand what went wrong.",
    placeholder: "I need help with…",
    replyEmail: "Reply email",
    replyEmailPlaceholder: "you@example.com",
    attach: "Attach screenshots",
    invalidAttachments:
      "Screenshots weren’t added. Choose up to 3 PNG, JPEG or WebP images, 5 MB each.",
    removeAttachment: "Remove screenshot",
    submit: "Send message",
    pending: "Sending…",
    success: "Message sent",
    successDescription: "We will get back to you as soon as possible.",
    close: "Close",
    invalid: "Check your message and reply email if requested.",
    failed: "Could not send your message. Try again.",
    includeErrorDetails: "Include error details",
    optional: "optional",
    directEmail: "Or email us directly at",
  },
  fr: {
    title: "Dites-nous comment nous pouvons vous aider",
    description:
      "Donnez-nous les détails qui nous aideront à répondre à votre question ou à comprendre le problème.",
    placeholder: "J’ai besoin d’aide pour…",
    replyEmail: "Adresse courriel pour la réponse",
    replyEmailPlaceholder: "vous@example.com",
    attach: "Joindre des captures d’écran",
    invalidAttachments:
      "Les captures d’écran n’ont pas été ajoutées. Choisissez jusqu’à 3 images PNG, JPEG ou WebP de 5 Mo chacune.",
    removeAttachment: "Retirer la capture d’écran",
    submit: "Envoyer le message",
    pending: "Envoi en cours…",
    success: "Message envoyé",
    successDescription: "Nous vous répondrons dès que possible.",
    close: "Fermer",
    invalid:
      "Vérifiez le message et, si elle est demandée, l’adresse courriel.",
    failed: "Impossible d’envoyer votre message. Réessayez.",
    includeErrorDetails: "Inclure les détails de l’erreur",
    optional: "facultatif",
    directEmail: "Ou écrivez-nous directement à",
  },
} satisfies Record<"en" | "fr", SupportFormMessages>;

export const getSupportFormMessages = (
  locale: string,
  messages: SupportFormProps["messages"],
) => {
  const language = locale.split("-")[0] ?? locale;
  return {
    ...(language === "fr" ? labels.fr : labels.en),
    ...messages?.[language],
    ...messages?.[locale],
  };
};

const useSupportFormMessages = (
  locale: SupportFormProps["locale"],
  messages: SupportFormProps["messages"],
) => getSupportFormMessages(useKrakstackLocale(locale), messages);

const FieldLabel = ({
  htmlFor,
  children,
  optional,
  optionalText,
}: {
  htmlFor: string;
  children: string;
  optional?: boolean;
  optionalText?: string | undefined;
}) => (
  <label htmlFor={htmlFor}>
    {children}
    {optional && optionalText && (
      <span style={styles.optional}> ({optionalText})</span>
    )}
  </label>
);

const SupportCheck = () => (
  <span
    style={{
      backgroundColor: `color-mix(in srgb, ${theme.colors.primary} 10%, transparent)`,
      color: theme.colors.primary,
      marginBottom: "0.25rem",
      display: "grid",
      width: "3rem",
      height: "3rem",
      placeItems: "center",
      borderRadius: "50%",
    }}
  >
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
  <div
    role="status"
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "0.75rem",
      padding: "2rem 1.5rem",
      border: `1px solid ${theme.colors.border}`,
      borderRadius: theme.radii.control,
      textAlign: "center",
    }}
  >
    <SupportCheck />
    <h2 style={styles.title}>{title}</h2>
    {description && <p style={styles.description}>{description}</p>}
  </div>
);

export const SupportForm = ({
  locale,
  messages,
  askForReplyEmail,
  defaultReplyEmail,
  supportEmail,
  errorDetails,
  onSubmit,
}: SupportFormProps) => {
  const copy = useSupportFormMessages(locale, messages);
  const details = supportDiagnostics(errorDetails);
  const [formState, setFormState] = useState(emptySupportForm);
  const submitting = useRef(false);
  const addAttachments = (files: readonly File[]) => {
    if (!submitting.current)
      setFormState((current) => addSupportAttachments(current, files));
  };

  const submit = async (form: FormData) => {
    if (submitting.current) return;
    const { state, request } = beginSupportSubmission(formState, {
      message: form.get("message"),
      replyEmail: form.get("replyEmail"),
      askForReplyEmail,
      errorDetails: details,
      includeErrorDetails: form.has("includeErrorDetails"),
    });
    setFormState(state);
    if (!request) return;

    submitting.current = true;
    try {
      await onSubmit(request);
      setFormState((current) => finishSupportSubmission(current, true));
    } catch {
      setFormState((current) => finishSupportSubmission(current, false));
    } finally {
      submitting.current = false;
    }
  };

  return (
    <SupportFormView
      messages={copy}
      state={formState}
      askForReplyEmail={askForReplyEmail}
      defaultReplyEmail={defaultReplyEmail}
      supportEmail={supportEmail}
      showDetails={Boolean(details)}
      onSubmit={submit}
      onAddScreenshots={addAttachments}
      onRemoveScreenshot={(index) =>
        setFormState((current) => removeSupportAttachment(current, index))
      }
    />
  );
};

export const SupportFormView = ({
  messages: copy,
  state: { attachments, invalidAttachments, status },
  askForReplyEmail,
  defaultReplyEmail,
  supportEmail,
  showDetails,
  onSubmit,
  onAddScreenshots,
  onRemoveScreenshot,
}: {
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

  return (
    <div style={styles.form}>
      {status === "success" ? (
        <SupportConfirmation
          title={copy.success}
          description={copy.successDescription}
        />
      ) : (
        <form
          style={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(new FormData(event.currentTarget));
          }}
          aria-busy={pending}
        >
          <fieldset disabled={pending} style={styles.fieldset}>
            {askForReplyEmail !== false && (
              <div style={styles.label}>
                <FieldLabel
                  htmlFor={`${id}-email`}
                  optional={askForReplyEmail !== true}
                  optionalText={copy.optional}
                >
                  {copy.replyEmail}
                </FieldLabel>
                <input
                  style={styles.input}
                  id={`${id}-email`}
                  name="replyEmail"
                  type="email"
                  autoComplete="email"
                  placeholder={copy.replyEmailPlaceholder}
                  maxLength={supportReplyEmailLimit}
                  defaultValue={defaultReplyEmail}
                  required={askForReplyEmail === true}
                />
              </div>
            )}
            <div style={{ display: "grid", gap: "0.5rem" }}>
              <textarea
                id={`${id}-message`}
                aria-label={copy.title}
                name="message"
                rows={8}
                style={styles.textarea}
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
                style={styles.file}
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
                <ul style={styles.attachments}>
                  {attachments.map((file, index) => (
                    <li key={index} style={styles.attachment}>
                      <span style={styles.attachmentMedia}>
                        <ImageIcon size={14} aria-hidden="true" />
                      </span>
                      <span style={styles.filename} title={file.name}>
                        {file.name}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        style={styles.attachmentRemove}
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
                <p role="alert" style={styles.alert}>
                  {copy.invalidAttachments}
                </p>
              )}
            </div>
            {showDetails && (
              <div style={styles.details}>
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
          {(status === "failed" || status === "invalid") && (
            <p role="alert" style={styles.alert}>
              {status === "invalid" ? copy.invalid : copy.failed}
            </p>
          )}
          <div style={styles.actions}>
            <Button
              type="button"
              variant="outline"
              style={styles.attach}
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
        <p style={styles.description}>
          {copy.directEmail}{" "}
          <a
            style={styles.link}
            href={`mailto:${encodeURIComponent(directEmail.value).replace(/%40/g, "@")}`}
          >
            {directEmail.value}
          </a>
        </p>
      )}
    </div>
  );
};

export const SupportPage = (props: SupportFormProps) => {
  const messages = useSupportFormMessages(props.locale, props.messages);
  return (
    <SupportPageView messages={messages}>
      <SupportForm {...props} />
    </SupportPageView>
  );
};

export const SupportPageView = ({
  messages: { title, description },
  children,
}: {
  messages: Pick<SupportFormMessages, "title" | "description">;
  children: ReactNode;
}) => {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} style={styles.page}>
      <header style={styles.pageHeader}>
        <h1 id={titleId} style={styles.pageTitle}>
          {title}
        </h1>
        {description && <p style={styles.pageDescription}>{description}</p>}
      </header>
      {children}
    </section>
  );
};

export type SupportDialogMessages = SupportFormMessages;
export type SupportDialogProps = SupportFormProps & { trigger?: ReactElement };

export const SupportDialog = ({ trigger, ...props }: SupportDialogProps) => {
  const copy = useSupportFormMessages(props.locale, props.messages);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const submitting = useRef(false);
  const [formKey, setFormKey] = useState(0);
  return (
    <SupportDialogView
      messages={copy}
      trigger={trigger}
      open={open}
      pending={pending}
      sent={sent}
      onOpenChange={(next) => {
        if (submitting.current) return false;
        if (next) {
          setSent(false);
          setFormKey((version) => version + 1);
        }
        setOpen(next);
      }}
    >
      <SupportForm
        key={formKey}
        {...props}
        onSubmit={async (request) => {
          submitting.current = true;
          setPending(true);
          try {
            await props.onSubmit(request);
            setSent(true);
          } finally {
            submitting.current = false;
            setPending(false);
          }
        }}
      />
    </SupportDialogView>
  );
};

export const SupportDialogView = ({
  messages: copy,
  trigger,
  open,
  pending,
  sent,
  onOpenChange,
  children,
}: {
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
      onOpenChange={onOpenChange}
      dismissDisabled={pending}
      trigger={trigger}
      triggerLabel={copy.title}
      title={
        sent ? (
          <>
            {copy.success}
            <CheckIcon style={styles.check} aria-hidden="true" />
          </>
        ) : (
          copy.title
        )
      }
      description={sent ? copy.successDescription : copy.description}
      headerRole={sent ? "status" : undefined}
      closeLabel={copy.close}
      closeStyle={sent ? "text" : "icon"}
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
}) => {
  const { model, send } = useModel(component, config);
  const { defaultReplyEmail, errorDetails, messages } = config;
  const state = Redacted.value(model.form);
  const form = (
    <SupportFormView
      messages={messages}
      state={state}
      askForReplyEmail={config.askForReplyEmail}
      defaultReplyEmail={defaultReplyEmail && Redacted.value(defaultReplyEmail)}
      supportEmail={config.supportEmail}
      showDetails={Boolean(errorDetails && Redacted.value(errorDetails).trim())}
      onSubmit={(fields) =>
        send(
          SupportMessage.SubmittedForm({
            fields: Redacted.make({
              message: String(fields.get("message") ?? ""),
              replyEmail: String(fields.get("replyEmail") ?? ""),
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

  if (config.inline)
    return <SupportPageView messages={messages}>{form}</SupportPageView>;

  return (
    <SupportDialogView
      messages={messages}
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
