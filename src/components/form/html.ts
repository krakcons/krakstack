import { Button } from "@/components/effectcn/button";
import {
  CheckboxIndicator,
  CheckboxRoot,
} from "@/components/effectcn/checkbox";
import { FieldError, FieldLabel, FieldRoot } from "@/components/effectcn/field";
import { Input, inputVariants } from "@/components/effectcn/input";
import {
  SelectIcon,
  SelectItem,
  SelectItemCheckbox,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectPopup,
  SelectPositioner,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectTrigger,
  SelectValue,
} from "@/components/effectcn/select";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { Effect, Redacted, Schema, Scope, Stream } from "effect";
import { Component, Mount, View } from "effect/ui";
import { Html } from "effect/ui/html";
import { Checkbox, Field, Select } from "effect/ui/kit";
import {
  FormMessage,
  formBehaviours,
  formOptions,
  isFormDirty,
  resolveFormMessages,
  type FormModelState,
} from "./index";
import type { FormField, FormProps, FormValue } from "./schema";

export { SubmitForm } from "./index";
export type { FormField, FormIssue, FormProps, FormValues } from "./schema";

const controlClass = inputVariants({ class: "disabled:opacity-50" });

const edited = (name: string, value: FormValue) =>
  FormMessage.Edited({ name, value: Redacted.make(value) });
type Message = typeof FormMessage.Type;
type Copy = ReturnType<typeof resolveFormMessages>;

const ProtectBeforeUnload = Mount.make(
  "KrakstackFormBeforeUnload",
  {},
  (element: HTMLElement) => {
    const browser = element.ownerDocument.defaultView;
    if (!browser) return Effect.succeed(Component.noop);
    const protect = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    return Effect.acquireRelease(
      Effect.sync(() => browser.addEventListener("beforeunload", protect)),
      () =>
        Effect.sync(() => browser.removeEventListener("beforeunload", protect)),
    ).pipe(Effect.andThen(Effect.never));
  },
);

const PreviewSelectedImage = Mount.make(
  "KrakstackFormPreviewImage",
  { args: { file: Schema.Redacted(Schema.File) } },
  (image: HTMLImageElement, _initial, changes) =>
    changes.pipe(
      Stream.switchMap(({ file }) =>
        Stream.fromEffect(
          Effect.scoped(
            Effect.acquireRelease(
              Effect.sync(() => {
                const url = URL.createObjectURL(Redacted.value(file));
                image.src = url;
                return url;
              }),
              (url) => Effect.sync(() => URL.revokeObjectURL(url)),
            ).pipe(Effect.andThen(Effect.never)),
          ),
        ),
      ),
      Stream.runDrain,
      Effect.as(Component.noop),
    ),
);

const fieldView = (
  h: Html.H<Message>,
  field: FormField,
  state: FormModelState,
  copy: Copy,
  locale: string,
  globallyDisabled: boolean,
): View.Child<Message, Scope.Scope> => {
  const { name, kind } = field;
  const values = Redacted.value(state.values);
  const value = Object.hasOwn(values, name) ? values[name] : undefined;
  const stringValue = typeof value === "string" ? value : "";
  const issues = Redacted.value(state.issues).filter(
    (issue) => issue.field === name,
  );
  const invalid = issues.length > 0;
  const disabled = globallyDisabled || Boolean(field.disabled);
  const required = field.required ? "" : undefined;
  const suffix = field.optional ? ` (${copy.optional})` : "";
  const fieldId = h.id(`field-${encodeURIComponent(name)}`);

  return Field(h, {
    key: name,
    props: {
      id: fieldId,
      invalid,
      disabled,
      described: Boolean(field.description),
    },
    view: (parts) => {
      const description =
        field.description &&
        parts
          .description(h.p.class("text-muted-foreground text-xs"))
          .children(field.description);
      const error =
        invalid &&
        FieldError(h, parts)
          ?.attr("role", "alert")
          .children(
            field.errorMessage ??
              issues.map((issue) => issue.message).join(", "),
          );
      const label = FieldLabel(h, parts).children(field.label, suffix);
      const revert =
        (kind === "text" || kind === "textarea") &&
        field.original !== undefined &&
        field.original !== stringValue &&
        Button(h, {
          variant: "link",
          props: { type: "button", disabled },
          onPress: edited(name, field.original),
        }).children(copy.revert);

      if (kind === "text" || kind === "textarea") {
        const common = {
          name,
          placeholder: field.placeholder,
          autofocus: field.autoFocus ? "" : undefined,
          required,
        };
        const control =
          kind === "text"
            ? Input(h, {
                props: { value: stringValue, disabled },
                onUpdate: ({ value }) => edited(name, value),
              })
                .attrs(common)
                .attr("type", field.type ?? "text")
                .attr("autocomplete", field.autoComplete)
            : // effectcn/input documents inputVariants for native textareas.
              h.textarea
                .class(
                  inputVariants({
                    class: "h-auto min-h-16 py-2 disabled:opacity-50",
                  }),
                )
                .attrs(common)
                .value(stringValue)
                .attr(
                  "rows",
                  field.rows === undefined ? undefined : String(field.rows),
                )
                .on("input", ({ value }) =>
                  edited(name, field.nullable && value === "" ? null : value),
                );
        return FieldRoot(h, parts).children(
          h.div
            .class("flex items-center justify-between gap-2")
            .children(label, revert),
          parts.control(control),
          description,
          error,
        );
      }
      if (kind === "checkbox") {
        return FieldRoot(h, parts).children(
          h.div.class("flex items-center gap-2").children(
            Checkbox(h, {
              props: {
                id: fieldId,
                checked: value === true,
                disabled,
                name,
                required: field.required,
              },
              onEmit: { Toggled: ({ checked }) => edited(name, checked) },
              view: (checkbox) =>
                parts
                  .control(
                    CheckboxRoot(h, checkbox, {
                      class: "aria-invalid:border-destructive",
                    }),
                  )
                  .children(CheckboxIndicator(h, checkbox)),
            }),
            label,
          ),
          description,
          error,
        );
      }
      if (kind === "select" || kind === "multiSelect") {
        const selected =
          kind === "select" ? [stringValue] : Array.isArray(value) ? value : [];
        const search = field.searchPlaceholder
          ? (Redacted.value(state.search)[name] ?? "")
          : "";
        const query = search.trim().toLowerCase();
        const shown = field.options.filter(
          ({ label, value }) =>
            selected.includes(value) || label.toLowerCase().includes(query),
        );
        const missing = selected.filter(
          (value) =>
            value !== "" &&
            !field.options.some((option) => option.value === value),
        );
        const items = [
          ...shown,
          ...missing.map((value) => ({ value, label: value })),
        ];
        const filter =
          field.searchPlaceholder &&
          h.input
            .class(controlClass)
            .attr("type", "search")
            .attr("placeholder", field.searchPlaceholder)
            .attr("aria-label", field.searchPlaceholder)
            .disabled(disabled)
            .value(search)
            .on("input", ({ value }) =>
              FormMessage.Searched({ name, value: Redacted.make(value) }),
            );
        const empty =
          query &&
          !shown.some(({ label }) => label.toLowerCase().includes(query)) &&
          field.emptyLabel &&
          h.p.attr("role", "status").children(field.emptyLabel);
        const multiple = kind === "multiSelect";
        const placeholder =
          (!multiple && items.find(({ value }) => value === "")?.label) ||
          (field.placeholder ?? copy.select);
        const options =
          multiple || items.some(({ value }) => value === "")
            ? items
            : [{ value: "", label: placeholder }, ...items];
        return FieldRoot(h, parts).children(
          label,
          filter,
          Select(h, {
            props: {
              open: !disabled && state.openSelect === name,
              id: fieldId,
              items: options,
              value: multiple ? selected : stringValue,
              multiple,
              disabled,
              name,
              required: field.required,
              placeholder,
              alignItemWithTrigger: false,
              modal: false,
            },
            onEmit: {
              RequestedOpen: () => FormMessage.SelectOpened({ name }),
              RequestedClose: () => FormMessage.SelectClosed({ name }),
              Picked: ({ value }) => {
                const next = value ?? (multiple ? [] : "");
                return edited(
                  name,
                  field.nullable && next.length === 0 ? null : next,
                );
              },
              Settled: () => undefined,
            },
            view: (select) =>
              h.div.children(
                parts
                  .control(
                    SelectTrigger(h, select, {
                      class: "w-full min-w-0 aria-invalid:border-destructive",
                    }),
                  )
                  .children(SelectValue(h, select), SelectIcon(h, select)),
                SelectPositioner(h, select).children(
                  SelectPopup(h, select).children(
                    SelectScrollUpArrow(h, select),
                    SelectList(h, select)
                      .attr("aria-label", field.label)
                      .children(
                        options.map(({ value, label }) =>
                          SelectItem(h, select, { value }).children(
                            multiple && SelectItemCheckbox(h),
                            SelectItemText(h, select).children(label),
                            !multiple &&
                              SelectItemIndicator(h, select, { value }),
                          ),
                        ),
                      ),
                    SelectScrollDownArrow(h, select),
                  ),
                ),
              ),
          }),
          empty,
          description,
          error,
        );
      }
      if (kind === "keyValue") {
        const entries =
          value &&
          typeof value === "object" &&
          !Array.isArray(value) &&
          !(value instanceof File)
            ? Object.entries(value)
            : [];
        const update = (index: number, key: string, value: string) =>
          edited(
            name,
            Object.fromEntries(
              entries.map((pair, i) => (i === index ? [key, value] : pair)),
            ),
          );
        const hasBlank = entries.some(([key]) => key === "");
        return FieldRoot(h, parts).children(
          h.fieldset
            .attr(
              "aria-describedby",
              [
                description && `${fieldId}-description`,
                invalid && `${fieldId}-error`,
              ]
                .filter(Boolean)
                .join(" ") || undefined,
            )
            .class("grid min-w-0 gap-2")
            .children(
              h.legend
                .class("text-sm font-medium")
                .children(field.label, suffix),
              entries.map(([key, value], index) =>
                h.div
                  .key(String(index))
                  .class("flex min-w-0 items-center gap-2")
                  .children(
                    h.input
                      .class(controlClass)
                      .value(key)
                      .disabled(disabled)
                      .attr("aria-label", `${copy.key} ${index + 1}`)
                      .attr("placeholder", copy.key)
                      .attr("aria-invalid", invalid ? "true" : undefined)
                      .on("input", (event) =>
                        entries.some(
                          ([existing], i) =>
                            i !== index && existing === event.value,
                        )
                          ? undefined
                          : update(index, event.value, value),
                      ),
                    h.input
                      .class(controlClass)
                      .value(value)
                      .disabled(disabled)
                      .attr("aria-label", `${copy.value} ${index + 1}`)
                      .attr("placeholder", copy.value)
                      .attr("aria-invalid", invalid ? "true" : undefined)
                      .on("input", (event) => update(index, key, event.value)),
                    Button(h, {
                      variant: "secondary",
                      props: { type: "button", disabled },
                      onPress: edited(
                        name,
                        entries.length === 1 && field.nullable
                          ? null
                          : Object.fromEntries(
                              entries.filter((_, i) => i !== index),
                            ),
                      ),
                    }).children(copy.remove),
                  ),
              ),
              Button(h, {
                size: "sm",
                class: "justify-self-start",
                props: { type: "button", disabled: disabled || hasBlank },
                onPress: edited(
                  name,
                  Object.fromEntries([...entries, ["", ""]]),
                ),
              }).children(copy.add),
              field.description &&
                h.p
                  .attr("id", `${fieldId}-description`)
                  .class("text-muted-foreground text-xs")
                  .children(field.description),
              invalid &&
                h.p
                  .attr("id", `${fieldId}-error`)
                  .attr("role", "alert")
                  .class("text-destructive text-xs")
                  .children(
                    field.errorMessage ??
                      issues.map((issue) => issue.message).join(", "),
                  ),
            ),
        );
      }
      const file = value instanceof File ? value : undefined;
      const size = kind === "image" ? field.size : undefined;
      const image =
        kind === "image" && (file || stringValue)
          ? h.img
              .class("rounded-md object-cover")
              .attr("alt", field.label)
              .attr("width", size ? String(size.width) : undefined)
              .attr("height", size ? String(size.height) : undefined)
          : undefined;
      return FieldRoot(h, parts).children(
        label,
        image &&
          (file
            ? image.onMount(PreviewSelectedImage({ file: Redacted.make(file) }))
            : image.attr("src", stringValue)),
        parts.control(
          h.input
            .class(controlClass)
            .attr("name", name)
            .attr("type", "file")
            .attr("accept", kind === "image" ? "image/*" : field.accept)
            .attr("aria-required", field.required ? "true" : undefined)
            .value("")
            .on("change", ({ files }) =>
              files[0] ? edited(name, files[0]) : undefined,
            ),
        ),
        (file || (kind === "image" && stringValue)) &&
          h.div.class("flex flex-wrap items-center gap-2").children(
            file && h.span.class("text-sm").children(file.name),
            Button(h, {
              variant: "outline",
              size: "sm",
              props: { type: "button", disabled },
              onPress: edited(name, kind === "image" ? null : undefined),
            }).children(copy.remove),
          ),
        description,
        size?.suggestedWidth !== undefined &&
          size.suggestedHeight !== undefined &&
          h.p
            .class("text-muted-foreground text-xs")
            .children(
              locale.split("-")[0] === "fr"
                ? "Taille de l’image suggérée : "
                : "Suggested image size: ",
              `${size.suggestedWidth} × ${size.suggestedHeight}`,
            ),
        error,
      );
    },
  });
};

export const renderForm = (
  h: Html.H<Message>,
  props: FormProps,
  state: FormModelState,
  locale: string,
): View.Content<Message, Scope.Scope> => {
  const copy = resolveFormMessages(locale, props.messages);
  const pending = state.status === "pending";
  const disabled = Boolean(props.disabled) || pending;
  const dirty = isFormDirty(state);
  const formIssues = Redacted.value(state.issues).filter(
    ({ field }) => field === undefined,
  );
  const feedback =
    state.status === "invalid"
      ? formIssues.map(({ message }) => message).join(", ") || copy.invalid
      : state.status === "failed"
        ? Redacted.value(state.failure) || copy.failed
        : undefined;

  return h.form
    .class("grid gap-6", props.className)
    .attr("novalidate", "")
    .attr("aria-busy", pending ? "true" : "false")
    .on("submit", FormMessage.Submitted(), { preventDefault: "always" })
    .children(
      props.protectBeforeUnload &&
        dirty &&
        !pending &&
        h.span.attr("hidden", "").onMount(ProtectBeforeUnload({})),
      props.groups.map((group, index) =>
        h.fieldset
          .key(String(index))
          .class("grid min-w-0 gap-4")
          .attr("disabled", disabled ? "" : undefined)
          .children(
            group.legend &&
              h.legend.class("pb-1 text-sm font-medium").children(group.legend),
            group.description &&
              h.p
                .class("text-muted-foreground text-sm")
                .children(group.description),
            group.fields.map((field) =>
              fieldView(h, field, state, copy, locale, disabled),
            ),
          ),
      ),
      feedback &&
        h.p
          .attr("role", "alert")
          .class("text-destructive text-sm")
          .children(feedback),
      state.status === "saved" &&
        h.p.attr("role", "status").class("text-sm").children(copy.success),
      h.div.class("flex flex-wrap items-center gap-3").children(
        Button(h, {
          loading: pending,
          props: {
            type: "submit",
            disabled: disabled || Boolean(props.dirtyOnly && !dirty),
          },
        }).children(pending ? copy.pending : copy.submit),
        props.showReset &&
          Button(h, {
            variant: "outline",
            props: { type: "button", disabled },
            onPress: FormMessage.Reset(),
          }).children(copy.reset),
      ),
    );
};

export const Form = Html.component({
  ...formOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...formBehaviours,
  view: (h, model) =>
    renderForm(
      h,
      h.props,
      model,
      h.props.locale ?? h.reads.localeConfig?.locale ?? "en",
    ),
});
