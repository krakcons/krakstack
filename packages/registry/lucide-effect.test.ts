import {
  AlarmCheck,
  AlarmClockCheck,
  Camera,
  Check,
  type LucideIconProps,
} from "@krak-stack/registry/lucide-effect";
import * as renderers from "@krak-stack/registry/lucide-effect";
import { expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { Html, HtmlServer } from "effect/ui/html";
import { icons } from "lucide";

it("exports every Lucide icon and alias from the public subpath", () => {
  expect(Object.keys(renderers).sort()).toEqual(
    [...Object.keys(icons), "createLucideIcon"].sort(),
  );
});

it.effect("renders legacy, new, and aliased icons on the server", () =>
  Effect.gen(function* () {
    const props: LucideIconProps = { size: 16 };
    const IconPreview = Html.component({
      name: "IconPreview",
      model: Schema.Null,
      message: Schema.Never,
    }).make({
      init: () => null,
      update: () => null,
      view: (h) =>
        h.div.children(
          Check(h),
          Camera(h, props),
          AlarmClockCheck(h),
          AlarmCheck(h),
        ),
    });
    const { html, failures } = yield* HtmlServer.renderToHtml(IconPreview, {});
    expect(failures).toEqual([]);
    const svg = html.match(/<svg\b[\s\S]*?<\/svg>/g) ?? [];
    expect(svg).toHaveLength(4);
    expect(svg[1]).toContain('width="16"');
    expect(svg[2]).toBe(svg[3]);
  }),
);
