import { Schema, Struct } from "effect";
import { counterClasses } from "./classes";

export const SaveCountArgsSchema = Schema.Struct({
  counterId: Schema.NonEmptyString,
  count: Schema.Int,
}).annotate({ identifier: "SaveCountArgs" });

export type SaveCountArgs = typeof SaveCountArgsSchema.Type;

const CounterMessageOverrides = Schema.Struct({
  title: Schema.optionalKey(Schema.String),
  decrement: Schema.optionalKey(Schema.String),
  increment: Schema.optionalKey(Schema.String),
  reset: Schema.optionalKey(Schema.String),
  save: Schema.optionalKey(Schema.String),
  saving: Schema.optionalKey(Schema.String),
  saveFailed: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "CounterMessageOverrides" });

export const CounterPropsSchema = Schema.Struct({
  counterId: Schema.NonEmptyString,
  initialCount: Schema.optional(Schema.Int),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(CounterMessageOverrides)),
  ),
  classes: Schema.optional(
    Schema.Record(
      Schema.Literals(Struct.keys(counterClasses)),
      Schema.optionalKey(Schema.String),
    ),
  ),
}).annotate({ identifier: "CounterProps" });

export type CounterProps = typeof CounterPropsSchema.Type;
