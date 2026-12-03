import { describe, expect, it } from "@effect/vitest";
import { shouldBlockNavigation, shouldProtectBeforeUnload } from "./index";

describe("unsaved navigation policy", () => {
  it("lets hosts disable unload protection without disabling in-app navigation blocking", () => {
    expect(shouldBlockNavigation({ dirty: true })).toBe(true);
    expect(
      shouldProtectBeforeUnload({ dirty: true, protectBeforeUnload: false }),
    ).toBe(false);
    expect(shouldProtectBeforeUnload({ dirty: true })).toBe(true);
    expect(shouldProtectBeforeUnload({ dirty: true, enabled: false })).toBe(
      false,
    );
    expect(shouldProtectBeforeUnload({ dirty: false })).toBe(false);
  });
});
