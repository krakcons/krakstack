import { Effect, Redacted, Schema, Stream } from "effect";
import { Component, Subscription, UiSchema, View } from "effect/ui";

const Secret = Schema.Redacted(Schema.String, { disallowJsonEncode: true });
const Overrides = Schema.Struct({
  show: Schema.optionalKey(Schema.String),
  hide: Schema.optionalKey(Schema.String),
  hidden: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "CopyValueMessageOverrides" });
export const CopyValueTranslations = Schema.Record(Schema.String, Overrides);
export type CopyValueMessages = Required<typeof Overrides.Type>;
const labels = {
  en: { show: "Show", hide: "Hide", hidden: "Hidden value" },
  fr: { show: "Afficher", hide: "Masquer", hidden: "Valeur masquée" },
};
export const copyValueMessages = (
  locale = "en",
  messages?: Partial<Record<string, Partial<CopyValueMessages>>>,
): CopyValueMessages => ({
  ...(locale.startsWith("fr") ? labels.fr : labels.en),
  ...messages?.[locale.split("-")[0] ?? locale],
  ...messages?.[locale],
});

export const CopyValueMessage = UiSchema.TaggedEnum({
  Toggled: {},
  Hidden: {},
  Focused: {},
}).annotate({ identifier: "CopyValueMessage" });

export const copyValueOptions = {
  name: "CopyValue",
  props: Schema.Struct({
    value: Secret,
    secret: Schema.optionalKey(Schema.Boolean),
    disabled: Schema.optionalKey(Schema.Boolean),
    autoHideDelay: Schema.optionalKey(Schema.Number),
  }).annotate({ identifier: "CopyValueModelProps" }),
  model: Schema.Struct({
    revealedValue: Schema.NullOr(Secret),
  }).annotate({ identifier: "CopyValueModel" }),
  message: CopyValueMessage,
  restore: false,
} as const;

type Props = typeof copyValueOptions.props.Type;
type Model = typeof copyValueOptions.model.Type;
type Message = typeof CopyValueMessage.Type;
const Definition = Component.define(copyValueOptions);
export const isCopyValueRevealed = (model: Model, props: Props) =>
  props.secret === true &&
  !props.disabled &&
  model.revealedValue !== null &&
  Redacted.value(model.revealedValue) === Redacted.value(props.value);

const update: (
  context: Component.Update<Model, Message, never, Props>,
  message: Message,
) => Model = Definition.update({
  Toggled: ($) =>
    !$.props.secret || $.props.disabled
      ? $.model
      : {
          revealedValue: isCopyValueRevealed($.model, $.props)
            ? null
            : $.props.value,
        },
  Hidden: () => ({ revealedValue: null }),
  Focused: ($) => $.model,
});

export const copyValueBehaviours = {
  init: (): Model => ({ revealedValue: null }),
  update,
  subscriptions: ({ model, props }: { model: Model; props: Props }) => {
    if (model.revealedValue === null) return [];
    if (!isCopyValueRevealed(model, props)) {
      return [
        Subscription.make(
          "hide-stale-value",
          Stream.make(CopyValueMessage.Hidden()),
        ),
      ];
    }
    const delay = props.autoHideDelay ?? 0;
    return delay > 0 && Number.isFinite(delay)
      ? [
          Subscription.make("auto-hide-value", delay, (ms) =>
            Stream.fromEffect(
              Effect.sleep(ms).pipe(Effect.as(CopyValueMessage.Hidden())),
            ),
          ),
        ]
      : [];
  },
};

export const CopyValueModel = Definition.make({
  ...copyValueBehaviours,
  view: () => View.text(""),
});
