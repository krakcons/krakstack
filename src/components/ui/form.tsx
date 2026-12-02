import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createFormHook,
  createFormHookContexts,
  useStore,
} from "@tanstack/react-form";
import { Block } from "@tanstack/react-router";
import { Option, Schema } from "effect";
import { Loader2, Plus, Trash, Languages } from "lucide-react";
import type { InputHTMLAttributes, JSX } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  FilePicker,
  type FilePickerMessageTranslations,
} from "@/components/ui/file-picker";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  VirtualizedCombobox,
  virtualizedComboboxMessages,
  type VirtualizedComboboxMessageTranslations,
  type VirtualizedComboboxOption,
} from "@/components/ui/virtualized-combobox";

import { useKrakstackLocale } from "@/components/ui/krakstack-provider";
export type FormMessages = {
  keyValueKey: string;
  keyValueValue: string;
  keyValueDelete: string;
  keyValueAdd: string;
  accepts: (accepts: string) => string;
  delete: string;
  suggestedImageSize: (width: string, height: string) => string;
  blockNavigationTitle: string;
  blockNavigationDescription: string;
  blockNavigationCancel: string;
  blockNavigationConfirm: string;
  submit: string;
  revert: string;
};

const messages = {
  en: {
    keyValueKey: "Key",
    keyValueValue: "Value",
    keyValueDelete: "Delete",
    keyValueAdd: "Add",
    accepts: (accepts: string) => `Accepts: ${accepts}`,
    delete: "Delete",
    suggestedImageSize: (width: string, height: string) =>
      `Suggested image size: ${width} x ${height}`,
    blockNavigationTitle: "Leave without saving?",
    blockNavigationDescription:
      "Your changes have not been saved. If you leave, you will lose your changes.",
    blockNavigationCancel: "Cancel",
    blockNavigationConfirm: "Confirm",
    submit: "Submit",
    revert: "Revert to default",
  },
  fr: {
    keyValueKey: "Clé",
    keyValueValue: "Valeur",
    keyValueDelete: "Supprimer",
    keyValueAdd: "Ajouter",
    accepts: (accepts: string) => `Accepte : ${accepts}`,
    delete: "Supprimer",
    suggestedImageSize: (width: string, height: string) =>
      `Taille de l'image suggérée : ${width} x ${height}`,
    blockNavigationTitle: "Quitter sans sauvegarder?",
    blockNavigationDescription:
      "Vos modifications n'ont pas été sauvegardés. Si vous quittez, vous perdrez vos modifications.",
    blockNavigationCancel: "Annuler",
    blockNavigationConfirm: "Confirmer",
    submit: "Soumettre",
    revert: "Revenir aux paramètres par défaut",
  },
} as const satisfies Record<"en" | "fr", FormMessages>;

export type FormMessageOverrides = Partial<FormMessages>;
export type FormMessageTranslations = Partial<
  Record<string, FormMessageOverrides>
>;

export const formMessages = (
  locale = "en",
  translations?: FormMessageTranslations,
) => ({
  ...(locale.startsWith("fr") ? messages.fr : messages.en),
  ...translations?.[locale.split("-")[0] ?? locale],
  ...translations?.[locale],
});

const useFormMessages = (
  locale?: string,
  translations?: FormMessageTranslations,
) => formMessages(useKrakstackLocale(locale), translations);

export const ErrorMessage = ({ text }: { text: string }) => {
  return (
    <em role="alert" className="text-destructive text-sm">
      {text}
    </em>
  );
};

const FieldErrorValue = Schema.Struct({
  message: Schema.String,
}).annotate({ identifier: "FieldErrorValue" });

export function FieldError({ errors = [] }: { errors?: readonly unknown[] }) {
  return errors?.length > 0 ? (
    <ErrorMessage
      text={errors
        .map((error) => {
          return Schema.decodeUnknownOption(FieldErrorValue)(error)
            .pipe(
              Option.map(({ message }) => message),
              Option.getOrElse(() => ""),
            )
            .split(" ")
            .map((word: string) => {
              if (word.startsWith("t:")) return word.slice(2);
              return word;
            })
            .join(" ");
        })
        .join(", ")}
    />
  ) : null;
}

const { fieldContext, useFieldContext, formContext, useFormContext } =
  createFormHookContexts();

export type DefaultFormOptions = {
  legend?: string;
  description?: string;
};
export type DefaultOptions = {
  label: JSX.Element | string;
  description?: string;
};

const TextField = ({
  children,
  ...props
}: React.ComponentProps<"input"> & DefaultOptions) => {
  const field = useFieldContext<string>();
  const invalid = !field.state.meta.isValid;

  return (
    <Field className="min-w-0" data-invalid={invalid}>
      <div className="flex w-full items-center gap-2">
        <FieldLabel htmlFor={field.name}>{props.label}</FieldLabel>
        {children}
      </div>
      <Input
        id={field.name}
        value={field.state.value ?? ""}
        onChange={(e) => field.handleChange(e.target.value)}
        {...props}
        aria-invalid={invalid}
      />
      {props.description && (
        <FieldDescription>{props.description}</FieldDescription>
      )}
      <FieldError errors={field.getMeta().errors} />
    </Field>
  );
};

const TextAreaField = ({
  children,
  ...props
}: React.ComponentProps<"textarea"> & DefaultOptions) => {
  const field = useFieldContext<string>();
  const invalid = !field.state.meta.isValid;

  return (
    <Field className="min-w-0" data-invalid={invalid}>
      <div className="flex w-full items-center gap-2">
        <FieldLabel htmlFor={field.name}>{props.label}</FieldLabel>
        {children}
      </div>
      <Textarea
        id={field.name}
        value={field.state.value ?? ""}
        onChange={(e) => field.handleChange(e.target.value)}
        {...props}
        aria-invalid={invalid}
      />
      {props.description && (
        <FieldDescription>{props.description}</FieldDescription>
      )}
      <FieldError errors={field.getMeta().errors} />
    </Field>
  );
};

const CheckboxField = (props: DefaultOptions) => {
  const field = useFieldContext<boolean>();
  const invalid = !field.state.meta.isValid;

  return (
    <Field data-invalid={invalid}>
      <div className="flex flex-row items-center gap-2">
        <Checkbox
          id={field.name}
          name={field.name}
          checked={field.state.value ?? false}
          onBlur={field.handleBlur}
          onCheckedChange={(checked: boolean) => field.handleChange(checked)}
          aria-invalid={invalid}
        />
        <FieldLabel htmlFor={field.name}>{props.label}</FieldLabel>
      </div>
      {props.description && (
        <FieldDescription>{props.description}</FieldDescription>
      )}
      <FieldError errors={field.getMeta().errors} />
    </Field>
  );
};

type SelectFieldOption = {
  label: string;
  value: string;
};

type SelectFieldProps = DefaultOptions & {
  options: readonly SelectFieldOption[];
  placeholder?: string | undefined;
} & ({ multiple?: false } | { multiple: true });

const SingleSelectControl = ({
  invalid,
  options,
  placeholder,
}: Omit<SelectFieldProps, "description" | "label" | "multiple"> & {
  invalid: boolean;
}) => {
  const field = useFieldContext<string>();

  return (
    <Select
      items={[...options]}
      required
      onValueChange={(value) => field.handleChange(value ?? "")}
      defaultValue={field.state.value}
    >
      <SelectTrigger className="gap-1" id={field.name} aria-invalid={invalid}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectOptions options={options} />
    </Select>
  );
};

const MultipleSelectControl = ({
  invalid,
  options,
  placeholder,
}: Omit<SelectFieldProps, "description" | "label" | "multiple"> & {
  invalid: boolean;
}) => {
  const field = useFieldContext<string[]>();

  return (
    <Select
      items={[...options]}
      onValueChange={(value) => field.handleChange(value ?? [])}
      multiple
      value={field.state.value ?? []}
    >
      <SelectTrigger className="gap-1" id={field.name} aria-invalid={invalid}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectOptions options={options} />
    </Select>
  );
};

const SelectOptions = ({
  options,
}: {
  options: readonly SelectFieldOption[];
}) => (
  <SelectContent>
    <SelectGroup>
      {options.map((option) => (
        <SelectItem key={option.label} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectGroup>
  </SelectContent>
);

const SelectField = ({
  description,
  label,
  multiple,
  options,
  placeholder,
}: SelectFieldProps) => {
  const field = useFieldContext<unknown>();
  const invalid = !field.state.meta.isValid;

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      {multiple ? (
        <MultipleSelectControl
          invalid={invalid}
          options={options}
          placeholder={placeholder}
        />
      ) : (
        <SingleSelectControl
          invalid={invalid}
          options={options}
          placeholder={placeholder}
        />
      )}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError errors={field.getMeta().errors} />
    </Field>
  );
};

const KeyValueField = (
  props: DefaultOptions & {
    locale?: string;
    messages?: FormMessageTranslations;
  },
) => {
  const labels = useFormMessages(props.locale, props.messages);
  const field = useFieldContext<Record<string, string>>();
  const invalid = !field.state.meta.isValid;

  const keyValues = Object.entries(field.state.value ?? {});

  const updateKeyValue = (key: string, value: string, index: number) => {
    return Object.fromEntries(
      Object.entries(field.state.value).map(([k, v], i) => {
        if (index === i) {
          return [key, value];
        }
        return [k, v];
      }),
    );
  };

  const deleteKeyValue = (index: number) => {
    return Object.fromEntries(
      Object.entries(field.state.value).filter((_, i) => {
        if (index === i) {
          return false;
        }
        return true;
      }),
    );
  };

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{props.label}</FieldLabel>
      {keyValues.map(([key, value], index) => (
        <div key={index} className="flex w-full flex-row items-center gap-2">
          <Input
            id={field.name}
            placeholder={labels.keyValueKey}
            name={field.name}
            type="text"
            className="w-auto"
            value={key}
            onChange={(e) => {
              field.handleChange(updateKeyValue(e.target.value, value, index));
            }}
          />
          <Input
            id={field.name}
            name={field.name}
            type="text"
            className="w-auto flex-1"
            placeholder={labels.keyValueValue}
            value={value}
            onChange={(e) => {
              field.handleChange(updateKeyValue(key, e.target.value, index));
            }}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={(e) => {
              e.preventDefault();
              field.handleChange(deleteKeyValue(index));
            }}
          >
            <Trash />
            {labels.keyValueDelete}
          </Button>
        </div>
      ))}
      <div className="flex flex-row items-center gap-2">
        <Button
          size="sm"
          className="mt-2"
          onClick={(e) => {
            e.preventDefault();
            field.setValue({
              ...field.state.value,
              "": "",
            });
          }}
        >
          <Plus />
          {labels.keyValueAdd}
        </Button>
      </div>
      {props.description && (
        <FieldDescription>{props.description}</FieldDescription>
      )}
      <FieldError errors={field.getMeta().errors} />
    </Field>
  );
};

/** @deprecated Use SelectField with the multiple prop. */
const MultiSelectField = (props: Omit<SelectFieldProps, "multiple">) => (
  <SelectField {...props} multiple />
);

type SearchableSelectFieldSharedProps<TData> = DefaultOptions & {
  emptyLabel: React.ReactNode;
  initialItems?: readonly VirtualizedComboboxOption<TData>[];
  items: readonly VirtualizedComboboxOption<TData>[];
  locale?: string;
  messages?: VirtualizedComboboxMessageTranslations;
  onSearchValueChange?: (value: string) => void;
  placeholder: React.ReactNode;
  renderItem?: (item: VirtualizedComboboxOption<TData>) => React.ReactNode;
  searchValue?: string;
};

type SearchableSelectFieldProps<TData> =
  SearchableSelectFieldSharedProps<TData> &
    ({ multiple?: false } | { multiple: true });

const getSearchableSelectItems = <TData,>(
  values: readonly string[],
  initialItems: readonly VirtualizedComboboxOption<TData>[],
  items: readonly VirtualizedComboboxOption<TData>[],
) => {
  const itemsByValue = new Map(
    [...initialItems, ...items].map((item) => [item.value, item]),
  );
  const selectedItems = values.map(
    (value) => itemsByValue.get(value) ?? { value, label: value },
  );
  const selectedValues = new Set(values);

  return {
    selectedItems,
    mergedItems: [
      ...selectedItems,
      ...items.filter(({ value }) => !selectedValues.has(value)),
    ],
  };
};

type SearchableSelectControlProps<TData> = Omit<
  SearchableSelectFieldSharedProps<TData>,
  "description" | "label"
> & {
  ariaLabel: string;
  invalid: boolean;
  name: string;
};

const SingleSearchableSelectControl = <TData,>({
  ariaLabel,
  emptyLabel,
  initialItems = [],
  invalid,
  items,
  locale,
  messages,
  name,
  onSearchValueChange,
  placeholder,
  renderItem,
  searchValue,
}: SearchableSelectControlProps<TData>) => {
  const field = useFieldContext<string>();
  const { selectedItems, mergedItems } = getSearchableSelectItems(
    field.state.value ? [field.state.value] : [],
    initialItems,
    items,
  );

  return (
    <VirtualizedCombobox<TData>
      ariaInvalid={invalid}
      ariaLabel={ariaLabel}
      emptyLabel={emptyLabel}
      items={mergedItems}
      locale={useKrakstackLocale(locale)}
      {...(messages ? { messages } : {})}
      onValueChange={(option) => field.handleChange(option?.value ?? "")}
      placeholder={placeholder}
      triggerId={name}
      value={selectedItems[0] ?? null}
      {...(onSearchValueChange ? { onSearchValueChange } : {})}
      {...(renderItem ? { renderItem } : {})}
      {...(searchValue === undefined ? {} : { searchValue })}
    />
  );
};

const MultipleSearchableSelectControl = <TData,>({
  ariaLabel,
  emptyLabel,
  initialItems = [],
  invalid,
  items,
  locale,
  messages,
  name,
  onSearchValueChange,
  placeholder,
  renderItem,
  searchValue,
}: SearchableSelectControlProps<TData>) => {
  const field = useFieldContext<string[]>();
  const { selectedItems, mergedItems } = getSearchableSelectItems(
    field.state.value ?? [],
    initialItems,
    items,
  );

  return (
    <VirtualizedCombobox<TData>
      ariaInvalid={invalid}
      ariaLabel={ariaLabel}
      emptyLabel={emptyLabel}
      items={mergedItems}
      locale={useKrakstackLocale(locale)}
      {...(messages ? { messages } : {})}
      multiple
      onValueChange={(options) =>
        field.handleChange(options.map(({ value }) => value))
      }
      placeholder={placeholder}
      triggerId={name}
      value={selectedItems}
      {...(onSearchValueChange ? { onSearchValueChange } : {})}
      {...(renderItem ? { renderItem } : {})}
      {...(searchValue === undefined ? {} : { searchValue })}
    />
  );
};

const SearchableSelectField = <TData,>({
  description,
  label,
  multiple,
  ...props
}: SearchableSelectFieldProps<TData>) => {
  const locale = useKrakstackLocale(props.locale);
  const field = useFieldContext<unknown>();
  const labels = virtualizedComboboxMessages(locale, props.messages);
  const invalid = !field.state.meta.isValid;
  const ariaLabel = Schema.is(Schema.String)(label) ? label : labels.search;
  const controlProps = {
    ...props,
    locale,
    ariaLabel,
    invalid,
    name: field.name,
  };

  return (
    <Field className="min-w-0" data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      {multiple ? (
        <MultipleSearchableSelectControl {...controlProps} />
      ) : (
        <SingleSearchableSelectControl {...controlProps} />
      )}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError errors={field.getMeta().errors} />
    </Field>
  );
};

const FileField = ({
  label,
  accept = "",
  filePickerMessages,
  locale: localeOverride,
  messages,
  onFileChange,
  required = false,
}: Omit<DefaultOptions, "description"> & {
  accept: InputHTMLAttributes<HTMLInputElement>["accept"];
  filePickerMessages?: FilePickerMessageTranslations;
  locale?: string;
  messages?: FormMessageTranslations;
  onFileChange?: (file: File | "") => void;
  required?: boolean;
}) => {
  const locale = useKrakstackLocale(localeOverride);
  const labels = formMessages(locale, messages);
  const field = useFieldContext<File | "">();
  const invalid = !field.state.meta.isValid;

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <FilePicker
        accept={accept}
        canClear={field.state.value instanceof File}
        {...(field.state.value instanceof File
          ? { file: field.state.value }
          : {})}
        id={field.name}
        invalid={invalid}
        locale={locale}
        messages={{
          ...filePickerMessages,
          [locale]: {
            ...filePickerMessages?.[locale.split("-")[0] ?? locale],
            ...filePickerMessages?.[locale],
            accepts: labels.accepts,
            deleteFile: labels.delete,
          },
        }}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(file) => {
          field.handleChange(file);
          onFileChange?.(file);
        }}
        onClear={() => {
          field.handleChange("");
          onFileChange?.("");
        }}
        required={required}
        title={
          field.state.value instanceof File ? field.state.value.name : label
        }
      />
      <FieldError errors={field.getMeta().errors} />
    </Field>
  );
};

const ImageField = ({
  filePickerMessages,
  label,
  locale: localeOverride,
  messages,
  size,
}: {
  filePickerMessages?: FilePickerMessageTranslations;
  label: string;
  locale?: string;
  messages?: FormMessageTranslations;
  size: {
    width: number;
    height: number;
    suggestedWidth?: number;
    suggestedHeight?: number;
  };
}) => {
  const locale = useKrakstackLocale(localeOverride);
  const labels = formMessages(locale, messages);
  const field = useFieldContext<File | string | null>();
  const invalid = !field.state.meta.isValid;

  const imageUrl = Schema.is(Schema.String)(field.state.value)
    ? field.state.value
    : undefined;
  const image = {
    alt: label,
    height: size.height,
    width: size.width,
    src: imageUrl ?? "",
  };

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <FilePicker
        accept="image/*"
        canClear={Boolean(field.state.value)}
        {...(field.state.value instanceof File
          ? { file: field.state.value }
          : {})}
        id={field.name}
        image={image}
        invalid={invalid}
        locale={locale}
        messages={{
          ...filePickerMessages,
          [locale]: {
            ...filePickerMessages?.[locale.split("-")[0] ?? locale],
            ...filePickerMessages?.[locale],
            accepts: labels.accepts,
            deleteFile: labels.delete,
          },
        }}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={field.handleChange}
        onClear={() => field.handleChange(null)}
        title={
          field.state.value instanceof File ? field.state.value.name : label
        }
      />
      {size.suggestedWidth && size.suggestedHeight && (
        <FieldDescription>
          {labels.suggestedImageSize(
            String(size.suggestedWidth),
            String(size.suggestedHeight),
          )}
        </FieldDescription>
      )}
      <FieldError errors={field.getMeta().errors} />
    </Field>
  );
};

export const BlockNavigation = ({
  locale,
  messages,
}: {
  locale?: string;
  messages?: FormMessageTranslations;
}) => {
  const labels = useFormMessages(locale, messages);
  const form = useFormContext();
  const shouldBlock = useStore(
    form.store,
    (formState) =>
      formState.isDirty && !(formState.isSubmitting || formState.isSubmitted),
  );

  return (
    <Block
      enableBeforeUnload={() => shouldBlock}
      shouldBlockFn={() => shouldBlock}
      withResolver
    >
      {({ status, proceed, reset }) => (
        <AlertDialog open={status === "blocked"}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{labels.blockNavigationTitle}</AlertDialogTitle>
              <AlertDialogDescription>
                {labels.blockNavigationDescription}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={reset}>
                {labels.blockNavigationCancel}
              </AlertDialogCancel>
              <AlertDialogAction onClick={proceed}>
                {labels.blockNavigationConfirm}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </Block>
  );
};

const SubmitButton = ({
  children,
  locale,
  messages,
}: {
  children?: React.ReactNode;
  locale?: string;
  messages?: FormMessageTranslations;
}) => {
  const labels = useFormMessages(locale, messages);
  const form = useFormContext();
  return (
    <form.Subscribe selector={(formState) => [formState.isSubmitting]}>
      {([isSubmitting]) => (
        <Button type="submit" disabled={isSubmitting} className="self-start">
          {isSubmitting && <Loader2 className="animate-spin" />}
          {children ?? labels.submit}
        </Button>
      )}
    </form.Subscribe>
  );
};

const FormErrorValue = Schema.Struct({
  form: Schema.optional(Schema.Unknown),
}).annotate({ identifier: "FormErrorValue" });
const getFormErrorText = <ErrorValue,>(error: ErrorValue) => {
  if (error == null) return undefined;
  return Schema.decodeUnknownOption(FormErrorValue)(error).pipe(
    Option.flatMap((value) => Option.fromNullishOr(value.form)),
    Option.map(String),
    Option.getOrElse(() => String(error)),
  );
};

const FormError = () => {
  const form = useFormContext();
  return (
    <form.Subscribe
      selector={(formState) => getFormErrorText(formState.errorMap.onSubmit)}
    >
      {(error) => (error ? <ErrorMessage text={error} /> : null)}
    </form.Subscribe>
  );
};

export const FieldWrapper = ({
  children,
  legend,
  localized = true,
  description,
  locales,
  editingLocale,
}: {
  children: React.ReactNode;
} & DefaultFormOptions & {
    localized?: boolean;
    editingLocale?: string;
    locales?: {
      label: string;
      value: string;
    }[];
  }) => {
  return (
    <FieldSet>
      {legend && (
        <FieldLegend className="flex items-center gap-2">
          {legend}
          {localized && editingLocale && locales && (
            <Badge variant="outline">
              <Languages />
              {locales.find((l) => l.value === editingLocale)?.label ??
                editingLocale}
            </Badge>
          )}
        </FieldLegend>
      )}
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldGroup>{children}</FieldGroup>
    </FieldSet>
  );
};

const RevertButton = ({
  locale,
  messages,
  original,
}: {
  locale?: string;
  messages?: FormMessageTranslations;
  original: string;
}) => {
  const labels = useFormMessages(locale, messages);
  const field = useFieldContext<string>();

  if (field.state.value !== original) {
    return (
      <div className="flex flex-1 justify-end">
        <Button
          variant="link"
          className="-mr-4 h-auto py-0"
          onClick={() => field.handleChange(original)}
        >
          {labels.revert}
        </Button>
      </div>
    );
  }
  return null;
};

const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    TextAreaField,
    SelectField,
    MultiSelectField,
    SearchableSelectField,
    CheckboxField,
    FileField,
    KeyValueField,
    ImageField,
    RevertButton,
  },
  formComponents: {
    SubmitButton,
    FormError,
    FieldWrapper,
    BlockNavigation,
  },
});

export { useAppForm, withForm, withFieldGroup };
