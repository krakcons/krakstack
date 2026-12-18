import { expect, it } from "@effect/vitest";
import { Effect, Layer, Schema } from "effect";
import { Html } from "effect/ui/html";
import {
  HtmlLocator,
  HtmlPlay,
  TestMediaQueries,
} from "effect/ui/html/testing";
import { Locator, Story, TestHost } from "effect/ui/testing";
import { Check } from "@/lib/lucide-effect";
import {
  desktopSidebarQuery,
  PersistDesktopSidebar,
  SidebarLayout,
} from "./html";
import { SidebarLayoutMessage } from "./index";

it.effect("toggles the desktop sidebar with Command+B or Control+B", () =>
  Effect.gen(function* () {
    const TestLayout = Html.component({
      name: "SidebarShortcutTest",
      model: Schema.Null,
      message: Schema.Never,
    }).make({
      init: () => null,
      update: () => null,
      view: (h) =>
        SidebarLayout(h, {
          props: { groups: [], defaultOpen: true },
        }),
    });
    yield* TestMediaQueries.set(desktopSidebarQuery, true);
    const play = yield* HtmlPlay.make(TestLayout, {});
    const rail = Locator.attr("data-sidebar", "rail");
    yield* play.press("b", { meta: true });
    yield* play.expect(rail).toHaveAttribute("aria-expanded", "false");
    yield* play.press("b", { ctrl: true });
    yield* play.expect(rail).toHaveAttribute("aria-expanded", "true");
  }).pipe(
    Effect.provide(Layer.merge(TestHost.layer(), TestMediaQueries.layer)),
  ),
);

it.effect("toggles between the expanded and collapsed sidebar model", () =>
  Effect.gen(function* () {
    const story = yield* Story.make(SidebarLayout, {
      groups: [],
      defaultOpen: true,
    });
    expect(story.model.open).toBe(true);
    story.send(SidebarLayoutMessage.SetOpen({ open: false }));
    expect(story.model.open).toBe(false);
    story.resolve(PersistDesktopSidebar.make({ open: false }), undefined);
    story.send(SidebarLayoutMessage.SetOpen({ open: true }));
    expect(story.model.open).toBe(true);
    story.resolve(PersistDesktopSidebar.make({ open: true }), undefined);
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
      view: (h) =>
        SidebarLayout(h, {
          props: {
            groups: [
              {
                label: "Workspace",
                items: [
                  {
                    label: "Tasks",
                    href: "/admin",
                    icon: (h, options) =>
                      Check(h, options).attrs({
                        "aria-hidden": "false",
                        "aria-label": "Task icon",
                        role: "img",
                      }),
                  },
                  { label: "Settings", href: "/settings" },
                ],
              },
            ],
          },
        }),
    });
    yield* TestMediaQueries.set(desktopSidebarQuery, true);
    const play = yield* HtmlPlay.make(TestLayout, {});
    yield* play
      .expect(HtmlLocator.role("img", { name: "Task icon" }))
      .toHaveAttribute("width", "16");
    yield* play.click(Locator.attr("data-sidebar", "rail"));
    yield* play.expect(HtmlLocator.role("link", { name: "Tasks" })).toExist();
    yield* play
      .expect(HtmlLocator.role("link", { name: "Settings" }))
      .toExist();
  }).pipe(
    Effect.provide(Layer.merge(TestHost.layer(), TestMediaQueries.layer)),
  ),
);

it.effect(
  "opens one mobile drawer and closes it when returning to desktop",
  () =>
    Effect.gen(function* () {
      const TestLayout = Html.component({
        name: "MobileSidebarTest",
        model: Schema.Null,
        message: Schema.Never,
      }).make({
        init: () => null,
        update: () => null,
        view: (h) =>
          SidebarLayout(h, {
            props: {
              currentPath: "/admin/history",
              groups: [
                {
                  label: "Workspace",
                  items: [
                    {
                      label: "Tasks",
                      href: "/admin",
                      exact: true,
                      children: [
                        { label: "Task history", href: "/admin/history" },
                      ],
                    },
                  ],
                },
              ],
            },
            slots: { sidebarHeader: h.button.children("Organization") },
          }),
      });
      yield* TestMediaQueries.set(desktopSidebarQuery, false);
      const play = yield* HtmlPlay.make(TestLayout, {});
      const toggle = HtmlLocator.role("button", { name: "Toggle sidebar" });
      const organization = HtmlLocator.role("button", {
        name: "Organization",
        hidden: true,
      });
      const drawer = HtmlLocator.role("dialog", { name: "Toggle sidebar" });
      yield* play.expect(toggle).toHaveCount(1);
      yield* play.expect(organization).toHaveCount(0);
      yield* play.click(toggle);
      yield* play.expect(drawer).toExist();
      yield* play.expect(organization).toHaveCount(1);
      const history = HtmlLocator.role("link", { name: "Task history" });
      yield* play.expect(history).toHaveAttribute("aria-current", "page");
      yield* play.click(history);
      yield* play.expect(drawer).toBeAbsent();
      yield* play.click(toggle);
      yield* TestMediaQueries.set(desktopSidebarQuery, true);
      yield* play.expect(drawer).toBeAbsent();
      yield* play.expect(toggle).toHaveCount(2);
      yield* play.expect(organization).toHaveCount(1);
      const rail = Locator.attr("data-sidebar", "rail");
      yield* play.click(rail);
      yield* play.expect(rail).toHaveAttribute("aria-expanded", "false");
      yield* play.click(rail);
      yield* play.expect(rail).toHaveAttribute("aria-expanded", "true");
      yield* TestMediaQueries.set(desktopSidebarQuery, false);
      yield* play.expect(drawer).toBeAbsent();
      yield* play.expect(toggle).toHaveCount(1);
    }).pipe(
      Effect.provide(Layer.merge(TestHost.layer(), TestMediaQueries.layer)),
    ),
);
