import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { Locator, TestHost } from "effect/ui/testing";
import { VirtualizedCombobox } from "./html";
import {
  VirtualizedComboboxEvents as Events,
  VirtualizedComboboxMessage as Message,
} from "./index";

const items = Array.from({ length: 1_000 }, (_, index) => ({
  value: String(index),
  label: `City ${index}`,
}));

const props = {
  ariaLabel: "Pick cities",
  placeholder: "Choose",
  items,
  emptyLabel: "No results",
};

describe("VirtualizedCombobox HTML", () => {
  it.effect("keeps image options selectable when their thumbnail fails", () =>
    Effect.gen(function* () {
      const imageSrc = "/broken.png";
      const play = yield* HtmlPlay.make(VirtualizedCombobox, {
        ...props,
        items: [{ value: "logo", label: "Logo.png", imageSrc }],
        value: null,
      });
      yield* play.click(HtmlLocator.role("combobox", { name: "Pick cities" }));
      const image = Locator.attr("src", imageSrc);
      yield* play.expect(image).toExist();
      play.root.send(Message.ImageFailed({ src: imageSrc }));
      yield* play.expect(image).toBeAbsent();
      yield* play.click(HtmlLocator.role("option", { name: "Logo.png" }));
      assert.deepStrictEqual(
        play.root.emitted.filter((event) => event._tag === "ValueChanged"),
        [Events.ValueChanged({ value: "logo" })],
      );
    }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "searches the entire set, including options outside the initial virtual range",
    () =>
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(VirtualizedCombobox, {
          ...props,
          value: null,
        });
        yield* play.click(
          HtmlLocator.role("combobox", { name: "Pick cities" }),
        );
        yield* play
          .expect(HtmlLocator.role("option", { name: "City 0" }))
          .toExist();
        yield* play
          .expect(HtmlLocator.role("option", { name: "City 999" }))
          .toHaveCount(0);
        yield* play.type(
          HtmlLocator.role("combobox", { name: "Search..." }),
          "City 999",
        );
        yield* play
          .expect(HtmlLocator.role("option", { name: "City 999" }))
          .toExist();
        yield* play.click(HtmlLocator.role("option", { name: "City 999" }));
        assert.includeDeepMembers(
          [...play.root.emitted],
          [
            Events.OpenChanged({ open: true }),
            Events.SearchChanged({ searchValue: "City 999" }),
            Events.ValueChanged({ value: "999" }),
            Events.OpenChanged({ open: false }),
          ],
        );
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "scrolls the virtual range to keyboard highlights and activates the highlighted item",
    () =>
      Effect.gen(function* () {
        const trigger = HtmlLocator.role("combobox", { name: "Pick cities" });
        const search = HtmlLocator.role("combobox", { name: "Search..." });
        const last = HtmlLocator.role("option", { name: "City 999" });
        const play = yield* HtmlPlay.make(VirtualizedCombobox, {
          ...props,
          value: null,
        });
        yield* play.keydown(trigger, "ArrowUp");
        yield* play.expect(last).toHaveAttribute("data-highlighted", "");
        yield* play.keydown(search, "Enter");
        assert.includeDeepMembers(
          [...play.root.emitted],
          [Events.ValueChanged({ value: "999" })],
        );
      }).pipe(Effect.provide(TestHost.layer())),
  );

  it.effect(
    "preserves controlled selections outside the result set and emits clear requests",
    () =>
      Effect.gen(function* () {
        const trigger = HtmlLocator.role("combobox", { name: "Pick cities" });
        const play = yield* HtmlPlay.make(VirtualizedCombobox, {
          ...props,
          items: [items[0]!, items[1]!],
          multiple: true,
          value: [items[0]!, { value: "external", label: "Other city" }],
        });
        yield* play.expect(trigger).toHaveText("City 0, Other city");
        yield* play.click(trigger);
        yield* play.expect(Locator.text("2 selected")).toExist();
        yield* play
          .expect(HtmlLocator.role("option", { name: "City 0" }))
          .toHaveAttributes({ "aria-posinset": "1", "aria-setsize": "2" });
        yield* play.click(HtmlLocator.role("option", { name: "City 1" }));
        assert.includeDeepMembers(
          [...play.root.emitted],
          [Events.ValueChanged({ value: ["0", "external", "1"] })],
        );
        yield* play.click(
          HtmlLocator.role("button", { name: "Clear selection" }),
        );
        assert.includeDeepMembers(
          [...play.root.emitted],
          [Events.ValueChanged({ value: [] })],
        );
      }).pipe(Effect.provide(TestHost.layer())),
  );
});
