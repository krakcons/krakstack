import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { PermissionsInput } from "./html";

const props = {
  title: "Permissions",
  selectAllLabel: "Select all",
  clearAllLabel: "Clear all",
  groups: [
    {
      id: "documents",
      label: "Documents",
      options: [
        { id: "read", label: "Read" },
        { id: "write", label: "Write" },
      ],
    },
  ],
  selected: { read: true, hidden: true },
};
const button = (name: string) => HtmlLocator.role("button", { name });

it.effect("keeps other permission groups open when toggling a group", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(PermissionsInput, {
      ...props,
      groups: [
        ...props.groups,
        {
          id: "reports",
          label: "Reports",
          options: [{ id: "export", label: "Export" }],
        },
      ],
    });
    const documents = button("Documents 1/2");
    const reports = button("Reports 0/1");
    yield* play.expect(documents).toHaveAttribute("aria-expanded", "true");
    yield* play.click(reports);
    yield* play.expect(documents).toHaveAttribute("aria-expanded", "true");
    yield* play.expect(reports).toHaveAttribute("aria-expanded", "true");
    yield* play.click(documents);
    yield* play.expect(reports).toHaveAttribute("aria-expanded", "true");
  }).pipe(Effect.provide(TestHost.layer())),
);

it.effect(
  "emits changes only for displayed permissions and leaves selection controlled",
  () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(PermissionsInput, props);
      const write = HtmlLocator.role("checkbox", { name: "Write" });
      yield* play.expect(write).toExist();
      yield* play.change(write, { checked: true });
      yield* play.click(button("Select all"));
      yield* play.click(button("Clear all"));
      expect(play.root.emitted).toEqual([
        { _tag: "Changed", ids: ["write"], checked: true },
        { _tag: "Changed", ids: ["read", "write"], checked: true },
        { _tag: "Changed", ids: ["read", "write"], checked: false },
      ]);
    }).pipe(Effect.provide(TestHost.layer())),
);

it.effect("disables permission changes while saving", () =>
  Effect.gen(function* () {
    const play = yield* HtmlPlay.make(PermissionsInput, {
      ...props,
      disabled: true,
    });
    yield* play.expect(button("Select all")).toBeDisabled();
    yield* play
      .expect(HtmlLocator.role("checkbox", { name: "Write" }))
      .toBeDisabled();
    expect(play.root.emitted).toEqual([]);
  }).pipe(Effect.provide(TestHost.layer())),
);
