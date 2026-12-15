"use client";

import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import { Effect } from "effect";
import { useId } from "react";
import { useKrakstackLocale } from "@/components/krakstack-provider/react";
import { Button } from "@/components/ui/button";
import { React } from "@/lib/effect-ui-adapter/react";
import { counterClasses } from "../classes";
import {
  CounterMessage,
  counterBehaviours,
  counterOptions,
  resolveCounterMessages,
  savedCountText,
  readSavedCountLayer,
  SaveCount,
} from "../index";
import type { CounterProps, SaveCountArgs } from "../schema";

const CounterModel = React.component(counterOptions)
  .make(counterBehaviours)
  .pipe(Component.provide(readSavedCountLayer));

type ViewProps = CounterProps & {
  readonly onSave: (args: SaveCountArgs) => Promise<void>;
};

const bindSave = (save: ViewProps["onSave"]) =>
  CounterModel.pipe(
    Component.provide(
      SaveCount.layerFromEffect((args) =>
        Effect.tryPromise({
          try: () => save(args),
          catch: () => "unavailable" as const,
        }),
      ),
    ),
  );

export const Counter = (props: ViewProps) => (
  <CounterView key={props.counterId} {...props} />
);

const CounterView = ({ onSave, ...props }: ViewProps) => {
  const titleId = useId();
  const copy = resolveCounterMessages(
    useKrakstackLocale(props.locale),
    props.messages,
  );
  const classes = { ...counterClasses, ...props.classes };
  const component = React.useCommandBinding(onSave, bindSave);
  const { model, queries, send } = React.useView(component, props);
  const saving = model.saveStatus === "saving";

  return (
    <section aria-labelledby={titleId} className={classes.root}>
      <h2 id={titleId} className={classes.title}>
        {copy.title}
      </h2>
      <output aria-labelledby={titleId} className={classes.count}>
        {model.count}
      </output>
      <div className={classes.actions}>
        <Button
          type="button"
          variant="outline"
          onClick={() => send(CounterMessage.Decremented())}
        >
          {copy.decrement}
        </Button>
        <Button
          type="button"
          onClick={() => send(CounterMessage.Incremented())}
        >
          {copy.increment}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => send(CounterMessage.Reset())}
        >
          {copy.reset}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={saving}
          onClick={() => send(CounterMessage.SaveRequested())}
        >
          {saving ? copy.saving : copy.save}
        </Button>
      </div>
      <p role="status">
        {savedCountText(queries?.savedCount ?? AsyncResult.initial(), copy)}
      </p>
      <p role="alert">{model.saveStatus === "failed" ? copy.saveFailed : ""}</p>
    </section>
  );
};
