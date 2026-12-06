import { it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { Locator, TestHost } from "effect/ui/testing";
import { Example } from "./html.usage";
import { resolveCounterMessages } from "./index";

it.effect(
  "saves the decremented value and renders the refetched result in HTML",
  () =>
    Effect.gen(function* () {
      const copy = resolveCounterMessages();
      const play = yield* HtmlPlay.make(Example, {});
      yield* play.expect(Locator.text(copy.notSaved)).toExist();
      yield* play.click(HtmlLocator.role("button", { name: copy.decrement }));
      yield* play.click(HtmlLocator.role("button", { name: copy.save }));
      yield* play.expect(Locator.text(copy.saved(4))).toExist();
    }).pipe(Effect.provide(TestHost.layer())),
);
