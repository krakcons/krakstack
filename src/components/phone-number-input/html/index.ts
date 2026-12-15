import { Redacted, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html, HtmlCommand } from "effect/ui/html";
import { getCountryCallingCode } from "libphonenumber-js/max";
import { Input as TextInput } from "@/components/effectcn/input";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { VirtualizedCombobox } from "@/components/virtualized-combobox/html";
import { cn } from "@/lib/utils";
import { resolvePhoneNumberInputClasses } from "../classes";
import {
  changeNational,
  changePhoneDraft,
  formatPhoneOnBlur,
  getPhoneNumberView,
  normalizePhoneNumber,
  phoneCaretOffset,
  phoneDeletion,
  phoneNumberMessages,
} from "../index";
import { PhoneCountrySchema, PhoneNumberInputPropsSchema } from "../schema";

export { normalizePhoneNumber, type PhoneNumberDetails } from "../index";
export type { PhoneNumberSharedProps as PhoneNumberInputProps } from "../schema";

const Input = Html.ref("PhoneNationalInput", "input");
const Value = Schema.Redacted(Schema.String);
const Details = Schema.Redacted(
  Schema.NullOr(
    Schema.Struct({
      e164: Schema.String,
      extension: Schema.NullOr(Schema.String),
      country: Schema.NullOr(PhoneCountrySchema),
    }),
  ),
);
const Message = UiSchema.TaggedEnum({
  Changed: {
    value: Value,
    details: Details,
    country: PhoneCountrySchema,
    caret: Schema.optional(Schema.Int),
  },
  Ignored: {},
});
const Events = UiSchema.TaggedEnum({
  ValueChanged: { value: Value, details: Details, country: PhoneCountrySchema },
});
const options = {
  name: "PhoneNumberInput",
  props: PhoneNumberInputPropsSchema,
  model: Schema.Null,
  message: Message,
  events: Events,
  restore: false,
} as const;

export const PhoneNumberInput = Html.component({
  ...options,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  init: () => null,
  update: Component.define(options).update({
    Changed: ($, { value, details, country, caret }) => {
      if ($.props.disabled || $.props.readOnly) return null;
      const next = $.set(null).emit(
        Events.ValueChanged({ value, details, country }),
      );
      if (caret === undefined) return next;
      const { nationalValue } = getPhoneNumberView(
        { value: Redacted.value(value), country, countries: [country] },
        "en",
      );
      const position = phoneCaretOffset(nationalValue, caret);
      return next.run(
        HtmlCommand.select(Input, () => Message.Ignored(), { start: position }),
      );
    },
    Ignored: () => null,
  }),
  view: (h) => {
    const phoneNumberInputClasses = resolvePhoneNumberInputClasses(
      h.props.classes,
    );
    const p = h.props;
    const locale = p.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = phoneNumberMessages(locale);
    const {
      options,
      items,
      valid,
      callingCode,
      extension,
      nationalDigits,
      nationalValue,
    } = getPhoneNumberView(p, locale);
    const id = p.id ?? h.id("number");
    const statusId = h.id("status");
    const request = (
      next: ReturnType<typeof changeNational>,
      country = p.country,
      caret?: number,
    ) =>
      next &&
      Message.Changed({
        value: Redacted.make(next.value),
        details: Redacted.make(next.details),
        country,
        caret,
      });
    return h.div
      .attr("data-slot", "phone-number-input")
      .class(cn(phoneNumberInputClasses.root, p.containerClassName))
      .children(
        h.label
          .attr("for", id)
          .class(phoneNumberInputClasses.label)
          .children(p.label ?? copy.label),
        p.name &&
          h.input
            .attrs({ type: "hidden", name: p.name })
            .disabled(p.disabled ?? false)
            .value(p.value),
        h.div
          .class(
            "flex min-w-0 items-start gap-2 [&>div:first-child_button]:pr-3 [&>div:first-child_button+button]:hidden",
          )
          .children(
            VirtualizedCombobox(h, {
              props: {
                ariaLabel: copy.country,
                locale,
                items,
                value: items.find(({ value }) => value === p.country) ?? null,
                triggerLabel: `${p.country} +${callingCode}`,
                disabled: Boolean(p.disabled || p.readOnly),
                placeholder: p.country,
                emptyLabel: copy.empty,
                contentClassName: cn(
                  phoneNumberInputClasses.countryPopup,
                  p.contentClassName,
                ),
              },
              onEmit: (event) => {
                if (event._tag !== "ValueChanged") return undefined;
                const { value } = event;
                const selected = options.find((option) => option === value);
                return selected && selected !== p.country
                  ? request(
                      changeNational(
                        nationalDigits,
                        getCountryCallingCode(selected),
                        extension,
                        selected,
                      ),
                      selected,
                    )
                  : undefined;
              },
            }),
            TextInput(h, {
              props: { value: nationalValue, disabled: p.disabled },
              class: cn(phoneNumberInputClasses.numberInput, p.className),
            })
              .ref(Input)
              .attrs({
                id,
                type: "tel",
                inputmode: "numeric",
                autocomplete: p.autoComplete ?? "tel-national",
                readonly: p.readOnly ? "" : undefined,
                required: p.required ? "" : undefined,
                placeholder: p.placeholder,
                "aria-invalid": p.value && !valid ? "true" : undefined,
                "aria-describedby": statusId,
                "data-component": "phone-number-national",
              })
              .on("input", ({ value, selectionStart, composing }) => {
                if (composing) return undefined;
                const next = changePhoneDraft(
                  value,
                  callingCode,
                  extension,
                  p.country,
                  options,
                );
                return next
                  ? request(
                      next,
                      next.country,
                      next.keepCaret
                        ? value
                            .slice(0, selectionStart ?? value.length)
                            .replace(/\D/g, "").length
                        : undefined,
                    )
                  : Message.Ignored();
              })
              .on(
                "keydown",
                ({
                  key,
                  selectionStart,
                  selectionEnd,
                  ctrl,
                  meta,
                  alt,
                  composing,
                }) => {
                  if (
                    ctrl ||
                    meta ||
                    alt ||
                    composing ||
                    p.disabled ||
                    p.readOnly
                  )
                    return undefined;
                  if (key.length === 1 && /\D/.test(key))
                    return Message.Ignored();
                  const next = phoneDeletion(
                    nationalValue,
                    selectionStart ?? 0,
                    selectionEnd,
                    key,
                  );
                  return next
                    ? request(
                        changeNational(
                          next.draft,
                          callingCode,
                          extension,
                          p.country,
                        ),
                        p.country,
                        next.digits,
                      )
                    : undefined;
                },
                { preventDefault: true },
              )
              .on("blur", () => {
                const value = valid && formatPhoneOnBlur(p.value, p.country);
                return value && value !== p.value
                  ? request({
                      value,
                      details: normalizePhoneNumber(value, p.country),
                    })
                  : undefined;
              }),
          ),
        (p.withExtension || extension) &&
          h.div
            .class(phoneNumberInputClasses.extension)
            .attr("data-slot", "phone-number-extension")
            .children(
              h.label
                .attr("for", h.id("extension"))
                .class(phoneNumberInputClasses.hint)
                .children(copy.extension),
              TextInput(h, {
                props: { value: extension, disabled: p.disabled },
                onUpdate: ({ value }) =>
                  request(
                    changeNational(
                      nationalDigits,
                      callingCode,
                      value.replace(/\D/g, ""),
                      p.country,
                    ),
                  ),
              }).attrs({
                id: h.id("extension"),
                type: "text",
                inputmode: "numeric",
                readonly: p.readOnly ? "" : undefined,
              }),
            ),
        h.p
          .attrs({ id: statusId, "data-slot": "phone-number-status" })
          .class(phoneNumberInputClasses.hint)
          .children(
            valid
              ? `${valid.e164}${valid.extension ? ` ext. ${valid.extension}` : ""}`
              : copy.status,
          ),
      );
  },
});
