import { expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { Html } from "effect/ui/html";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { Story, TestHost } from "effect/ui/testing";
import { Check } from "@/lib/lucide-effect";
import { SidebarLayout } from "./html";
import { SidebarLayoutMessage } from "./index";

it.effect("toggles between the expanded and collapsed sidebar model", () =>
  Effect.gen(function* () {
    const story = yield* Story.make(SidebarLayout, { groups: [], defaultOpen: true });
    expect(story.model.open).toBe(true);
    story.send(SidebarLayoutMessage.SetOpen({ open: false }));
    expect(story.model.open).toBe(false);
    story.send(SidebarLayoutMessage.SetOpen({ open: true }));
    expect(story.model.open).toBe(true);
  }),
);

it.effect("renders navigation icons supplied as render functions", () =>
  Effect.gen(function* () {
    const TestLayout = Html.component({
      name: "TestLayout",
      model: Schema.Null,
      message: Schema.Never,
    }).make({
      init: () => null,
      update: () => null,
      view: (h) => SidebarLayout(h, {
        props: {
          groups: [{
            label: "Workspace",
            items: [{
              label: "Tasks",
              href: "/admin",
              icon: (h, options) => Check(h, options).attrs({
                "aria-hidden": "false",
                "aria-label": "Task icon",
                role: "img",
              }),
            }],
          }],
        },
      }),
    });
    const play = yield* HtmlPlay.make(TestLayout, {});
    yield* play.expect(HtmlLocator.role("img", { name: "Task icon" })).toHaveAttribute("width", "16");
  }).pipe(Effect.provide(TestHost.layer())),
);
