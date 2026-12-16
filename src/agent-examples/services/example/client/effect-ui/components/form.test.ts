import { it } from "@effect/vitest";
import { Effect } from "effect";
import { HttpApiError } from "effect/http-api";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import * as m from "@/paraglide/messages";
import { SaveExample } from "../index";
import { ExampleForm } from "./form";

it.effect(
  "validates the name before saving and keeps the draft on failure",
  () =>
    Effect.gen(function* () {
      const scene = yield* HtmlScene.make(ExampleForm, {
        scopeKey: "test-session",
      });
      const name = HtmlLocator.role("textbox", {
        name: m.agent_example_name(),
      });
      const create = HtmlLocator.role("button", {
        name: m.agent_example_create(),
      });
      const alert = HtmlLocator.role("alert");

      scene.type(name, "   ").click(create);
      scene.expect(name).toHaveAttribute("aria-invalid", "true");

      scene.type(name, "  Example  ").click(create).keepPending(SaveExample);
      scene.fail(SaveExample, new HttpApiError.InternalServerError({}));
      scene.expect(alert).toExist();
      scene.expect(name).toHaveValue("  Example  ");
    }),
);
