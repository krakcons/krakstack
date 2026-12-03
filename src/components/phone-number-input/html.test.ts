import { describe, expect, it } from "@effect/vitest";
import { Effect, Redacted } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { PhoneNumberInput } from "./html";

describe("PhoneNumberInput HTML", () => {
  it.effect(
    "requests normalized values and keeps the host's draft authoritative",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(PhoneNumberInput, {
          value: "",
          country: "CA",
          countries: ["CA", "US", "FR"],
        });
        const input = HtmlLocator.role("textbox", { name: "Phone number" });
        yield* play.type(input, "+33142345678 ext. 123");
        expect(play.root.emitted).toContainEqual({
          _tag: "ValueChanged",
          country: "FR",
          value: Redacted.make("+33142345678 ext. 123"),
          details: Redacted.make({
            e164: "+33142345678",
            extension: "123",
            country: "FR",
          }),
        });
        yield* play.expect(input).toHaveValue("");
      }).pipe(Effect.provide(TestHost.layer())),
  );
});
