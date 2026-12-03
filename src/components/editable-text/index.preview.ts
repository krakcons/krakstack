import { Effect } from "effect";
export const initialText = "KrakStack";
export const maxLength = 80;
export const simulateSave = (value: string, fail: boolean) =>
  Effect.sleep("400 millis").pipe(
    Effect.andThen(
      fail || !value.trim() ? Effect.fail("example validation") : Effect.void,
    ),
  );
