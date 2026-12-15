import { Effect } from "effect";
import { saveDemoCount } from "../index";
import { Counter } from "./.";

export const Example = () => (
  <Counter
    counterId="example"
    initialCount={5}
    onSave={(args) => Effect.runPromise(saveDemoCount(args))}
  />
);
