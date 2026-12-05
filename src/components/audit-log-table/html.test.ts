import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { AuditLogTable } from "./html";
import { auditLogPreview, auditPreviewPage } from "./index.preview";

it.effect(
  "renders a server page and requests navigation without replacing it",
  () =>
    Effect.gen(function* () {
      const state = { page: 0, pageSize: 20, eventName: "project.updated" };
      // The underlying HTML DataTable currently exposes an untyped host requirement.
      // @effect-diagnostics-next-line anyUnknownInErrorContext:off
      const play = yield* HtmlPlay.make(AuditLogTable, {
        ...auditLogPreview,
        ...auditPreviewPage(state, "en"),
        rowCount: 40,
        state,
      });
      const actor = HtmlLocator.role("cell", { name: /Camille Martin/ });
      yield* play.expect(actor).toExist();
      yield* play.click(
        HtmlLocator.role("button", { name: "Go to next page" }),
      );
      expect(play.root.emitted).toContainEqual({
        _tag: "StateChanged",
        state: {
          page: 1,
          pageSize: 20,
          filters: [
            { id: "eventName", kind: "values", values: ["project.updated"] },
          ],
        },
      });
      yield* play.expect(actor).toExist();
    }).pipe(Effect.provide(TestHost.layer())),
);

it.effect("clears an active Action filter without an event catalog", () =>
  Effect.gen(function* () {
    // The underlying HTML DataTable currently exposes an untyped host requirement.
    // @effect-diagnostics-next-line anyUnknownInErrorContext:off
    const play = yield* HtmlPlay.make(AuditLogTable, {
      entries: [],
      rowCount: 0,
      state: { page: 0, pageSize: 20, eventName: "project.updated" },
    });
    yield* play.click(HtmlLocator.role("menuitem", { name: "Filters" }));
    yield* play.click(
      HtmlLocator.role("menuitem", { name: "Clear all filters" }),
    );
    expect(play.root.emitted).toContainEqual({
      _tag: "StateChanged",
      state: { page: 0, pageSize: 20, filters: undefined },
    });
  }).pipe(Effect.provide(TestHost.layer())),
);
