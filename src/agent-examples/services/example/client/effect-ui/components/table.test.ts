import { it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing";
import { ExampleTable } from "./table";

it.effect("drops previous rows when the authenticated scope changes", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(ExampleTable, { scopeKey: "first" });
    const previousRow = HtmlLocator.role("cell", { name: "First account" });
    const nextRow = HtmlLocator.role("cell", { name: "Second account" });
    const row = {
      id: "example",
      userId: "first-user",
      name: "First account",
      description: null,
      active: true,
      createdAt: new Date(0),
      updatedAt: new Date(0),
    };

    scene.loaded("examples", [row]);
    scene.expect(previousRow).toExist();
    scene.props({ scopeKey: "second" });
    scene.expect(previousRow).toBeAbsent();
    scene.loaded("examples", [
      { ...row, userId: "second-user", name: "Second account" },
    ]);
    scene.expect(nextRow).toExist();
  }),
);
