import { Effect, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, Component, Query, UiSchema } from "effect/ui";
import { m } from "@/paraglide/messages";
import {
  CounterPropsSchema,
  SaveCountArgsSchema,
  type CounterProps,
  type SaveCountArgs,
} from "./schema";

const defaultMessages = (locale: "en" | "fr") => ({
  title: m.counter_example_title({}, { locale }),
  decrement: m.counter_example_decrement({}, { locale }),
  increment: m.counter_example_increment({}, { locale }),
  reset: m.interactions_reset({}, { locale }),
  save: m.counter_example_save({}, { locale }),
  saving: m.counter_example_saving({}, { locale }),
  saveFailed: m.counter_example_save_failed({}, { locale }),
  saved: (count: number) => m.counter_example_saved({ count }, { locale }),
  notSaved: m.counter_example_not_saved({}, { locale }),
  loading: m.counter_example_loading({}, { locale }),
  readFailed: m.counter_example_read_failed({}, { locale }),
});

export const resolveCounterMessages = (
  locale = "en",
  messages?: CounterProps["messages"],
) => {
  const language = locale.split("-")[0];
  return {
    ...defaultMessages(language === "fr" ? "fr" : "en"),
    ...messages?.[language ?? locale],
    ...messages?.[locale],
  };
};

export const CounterMessage = UiSchema.TaggedEnum({
  Decremented: {},
  Incremented: {},
  Reset: {},
  SaveRequested: {},
  SaveFinished: { ok: Schema.Boolean },
}).annotate({ identifier: "CounterMessage" });

// Demo data only; a production query would read from the application's API.
const savedCounts = new Map<string, number>();

class ReadSavedCount extends Query.Service<ReadSavedCount>()(
  "examples/counter/ReadSavedCount",
  {
    args: { counterId: Schema.NonEmptyString },
    success: Schema.NullOr(Schema.Int),
    error: Schema.Literal("unavailable"),
    staleTime: 0,
    persist: false,
  },
) {}

export const readSavedCountLayer = ReadSavedCount.toLayer(({ counterId }) =>
  Effect.sync(() => savedCounts.get(counterId) ?? null),
);

export const saveDemoCount = ({ counterId, count }: SaveCountArgs) =>
  Effect.sync(() => {
    savedCounts.set(counterId, count);
  });

export class SaveCount extends Command.Service<SaveCount>()(
  "examples/counter/SaveCount",
  {
    args: SaveCountArgsSchema,
    success: CounterMessage,
    invalidates: ({ counterId }) => [ReadSavedCount.entry({ counterId })],
  },
) {
  static layerFromEffect = (
    save: (args: SaveCountArgs) => Effect.Effect<void, "unavailable">,
  ) =>
    SaveCount.toLayer((args) =>
      Effect.suspend(() => save(args)).pipe(
        Effect.match({
          onSuccess: () => CounterMessage.SaveFinished({ ok: true }),
          onFailure: () => CounterMessage.SaveFinished({ ok: false }),
        }),
      ),
    );
}

export const saveDemoCountLayer = SaveCount.layerFromEffect(saveDemoCount);

export const savedCountText = (
  result: AsyncResult.AsyncResult<number | null, "unavailable">,
  copy: ReturnType<typeof resolveCounterMessages>,
) => {
  if (AsyncResult.isSuccess(result)) {
    return result.value === null ? copy.notSaved : copy.saved(result.value);
  }
  return AsyncResult.isFailure(result) ? copy.readFailed : copy.loading;
};

export const counterOptions = {
  name: "Counter",
  props: CounterPropsSchema,
  model: Schema.Struct({
    count: Schema.Int,
    initialCount: Schema.Int,
    saveStatus: Schema.Literals(["idle", "saving", "failed"]),
  }).annotate({ identifier: "CounterModel" }),
  message: CounterMessage,
  queries: {
    savedCount: {
      query: ReadSavedCount,
      args: ({ props }: { props: CounterProps }) => ({
        counterId: props.counterId,
      }),
      dropPrevious: true,
    },
  },
  restore: false,
} as const;

export const counterBehaviours = {
  init: ({ props }: { props: CounterProps }) => {
    const initialCount = props.initialCount ?? 0;
    return { count: initialCount, initialCount, saveStatus: "idle" as const };
  },
  update: Component.define(counterOptions).update({
    Decremented: ({ model }) => ({
      ...model,
      count: Math.max(Number.MIN_SAFE_INTEGER, model.count - 1),
    }),
    Incremented: ({ model }) => ({
      ...model,
      count: Math.min(Number.MAX_SAFE_INTEGER, model.count + 1),
    }),
    Reset: ({ model }) => ({ ...model, count: model.initialCount }),
    SaveRequested: ($) =>
      $.model.saveStatus === "saving"
        ? $.model
        : $.evolve({ saveStatus: "saving" }).run(
            SaveCount.make({
              counterId: $.props.counterId,
              count: $.model.count,
            }),
          ),
    SaveFinished: ({ model }, { ok }) => ({
      ...model,
      saveStatus: ok ? "idle" : "failed",
    }),
  }),
};
