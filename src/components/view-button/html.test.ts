import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { Locator, TestHost } from "effect/ui/testing";
import { ViewButton } from "./html";
import { Preview } from "./html/preview";
import { ViewEvents } from "./index";

it.effect(
  "requests an application-defined layout from an accessible icon-only trigger",
  () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(ViewButton, {
        locale: "fr",
        iconOnly: true,
        value: { view: "list", grouping: [], visibility: {} },
        layouts: [
          { id: "list", label: "Liste" },
          { id: "timeline", label: "Chronologie" },
        ],
      });
      const trigger = HtmlLocator.role("button", { name: "Affichage" });
      yield* play.expect(trigger).toHaveAttribute("aria-description", false);
      yield* play.click(trigger);
      yield* play.click(
        HtmlLocator.role("menuitemradio", { name: "Chronologie" }),
      );
      expect(play.root.emitted).toContainEqual(
        ViewEvents.Changed({ action: { _tag: "Layout", view: "timeline" } }),
      );
    }).pipe(Effect.provide(TestHost.layer())),
);

it.effect(
  "lets the icon-only preview change grouping and visibility directly",
  () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Preview, {});
      const iconExample = Locator.and(
        HtmlLocator.role("button", { name: "View" }),
        Locator.attr("title", "View"),
      );
      yield* play
        .expect(iconExample)
        .toHaveAttribute("aria-description", "View settings active");
      yield* play.click(iconExample);
      const status = HtmlLocator.role("menuitemcheckbox", { name: "Status" });
      const grouped = Locator.inside(
        HtmlLocator.role("group", { name: "Grouping" }),
        status,
      );
      const visible = Locator.inside(
        HtmlLocator.role("group", { name: "Columns" }),
        status,
      );
      yield* play.expect(grouped).toHaveAttribute("aria-checked", "false");
      yield* play.expect(visible).toHaveAttribute("aria-checked", "true");
      yield* play.click(grouped);
      yield* play.click(visible);
      yield* play.expect(grouped).toHaveAttribute("aria-checked", "true");
      yield* play.expect(visible).toHaveAttribute("aria-checked", "false");
    }).pipe(Effect.provide(TestHost.layer())),
);
