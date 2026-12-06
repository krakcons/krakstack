import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { CurrentActor, defineProjectAccess, withPolicy } from "./index";

it("merges matching roles without importing new roles or changing the original", () => {
  const courses = defineProjectAccess({
    project: "courses",
    permissions: ["read"],
    roles: { admin: ["read"], member: ["read"], editor: ["read"] },
  });
  const assets = defineProjectAccess({
    project: "assets",
    permissions: ["read", "write"],
    roles: {
      admin: ["read", "write"],
      member: ["read"],
      owner: ["read", "write"],
    },
  });
  const merged = courses.merge(assets);
  expect(merged.permissionsForRoles(["admin"])).toEqual(
    new Set(["courses:read", "assets:read", "assets:write"]),
  );
  expect(merged.permissionsForRoles(["editor", "owner"])).toEqual(
    new Set(["courses:read"]),
  );
  expect(courses.permissionsForRoles(["admin"])).toEqual(
    new Set(["courses:read"]),
  );
  expect(merged.qualify("read")).toBe("courses:read");

  const mapped = courses.merge(assets, {
    roles: { editor: "admin", member: null },
  });
  expect(mapped.permissionsForRoles(["editor"])).toEqual(
    new Set(["courses:read", "assets:read", "assets:write"]),
  );
  expect(mapped.permissionsForRoles(["member"])).toEqual(
    new Set(["courses:read"]),
  );
  expect(mapped.merge(merged).permissionsForRoles(["member"])).toEqual(
    new Set(["courses:read", "assets:read"]),
  );
});

it.effect(
  "checks only project-qualified grants from verified role membership",
  () =>
    Effect.gen(function* () {
      const access = defineProjectAccess({
        project: "courses",
        permissions: ["asset:read", "asset:delete"],
        roles: {
          viewer: ["asset:read"],
          editor: ["asset:read", "asset:delete"],
        },
      });
      const roles = ["viewer", "unknown", "__proto__"];
      const permissions = access.permissionsForRoles(roles);
      expect([...permissions]).toEqual(["courses:asset:read"]);
      yield* Effect.gen(function* () {
        expect(
          yield* Effect.succeed("result").pipe(
            withPolicy(access.permission("asset:read")),
          ),
        ).toBe("result");
        expect(
          (yield* Effect.flip(access.permission("asset:delete")))._tag,
        ).toBe("Forbidden");
      }).pipe(
        Effect.provideService(CurrentActor, {
          actor: { type: "user", userId: "user", organizationId: "org", roles },
          organizationId: "org",
          permissions: new Set([
            ...permissions,
            "another-project:asset:delete",
          ]),
        }),
      );
    }),
);
