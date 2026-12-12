import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import {
  CurrentActor,
  defineProjectAccess,
  defineResourceAccess,
  rolesFromAssignments,
  withPolicy,
  type ResourceRoleAssignment,
} from "./index";

it.effect("matches assignments to the active membership and exact resource", () =>
  Effect.gen(function* () {
    const resource = { type: "group", id: "group-a" } as const;
    const assignment = { organizationId: "org-a", memberId: "member-a", resource, roleId: "viewer" };
    let memberId: string | null = "member-a";
    let loaded = 0;
    let assignments: ResourceRoleAssignment<"group">[] = [assignment];
    const access = defineResourceAccess({
      resources: { group: { roles: { viewer: ["learner:read"] } } },
      loadRoles: rolesFromAssignments({
        resolveMemberId: (actor) => {
          expect(actor).toEqual({ organizationId: "org-a", userId: "alice" });
          return Effect.succeed(memberId);
        },
        loadAssignments: (lookup) => {
          expect(lookup).toEqual({ organizationId: "org-a", memberId, resource });
          loaded++;
          return Effect.succeed(assignments);
        },
      }),
    });
    const read = access.permission("learner:read", resource).pipe(
      Effect.provideService(CurrentActor, {
        actor: { type: "user", organizationId: "org-a", userId: "alice", roles: [] },
        organizationId: "org-a",
        permissions: new Set<string>(),
      }),
    );
    yield* read;
    for (const invalid of [
      { ...assignment, organizationId: "org-b" },
      { ...assignment, resource: { ...resource, id: "group-b" } },
      { ...assignment, roleId: "unknown" },
    ]) {
      assignments = [invalid];
      expect(yield* Effect.flip(read)).toMatchObject({ _tag: "Forbidden" });
    }
    assignments = [assignment];
    memberId = null;
    const before = loaded;
    expect(yield* Effect.flip(read)).toMatchObject({ _tag: "Forbidden" });
    expect(loaded).toBe(before);
    memberId = "member-after-rejoin";
    expect(yield* Effect.flip(read)).toMatchObject({ _tag: "Forbidden" });
  }),
);

it.effect("checks scoped roles without inheriting project-wide access or trusting API keys", () =>
  Effect.gen(function* () {
    const base = defineProjectAccess({
      project: "learning",
      permissions: ["learner:read"],
      roles: { admin: ["learner:read"] },
    });
    const failure = { _tag: "LookupFailed" } as const;
    const access = defineResourceAccess({
      resources: {
        group: { roles: { viewer: ["learner:read"] } },
        course: { roles: { viewer: ["course:read"] } },
      },
      loadRoles: ({ organizationId, userId, resource }) => {
        if (resource.id === "unavailable") return Effect.fail(failure);
        return Effect.succeed(
          organizationId === "org-a" && userId === "alice" && resource.id === "assigned"
            ? ["viewer"]
            : ["unknown"],
        );
      },
    });
    const actor: CurrentActor["actor"] = {
      type: "user", organizationId: "org-a", userId: "alice", roles: [],
    };
    const run = Effect.provideService(CurrentActor, {
      actor, organizationId: "org-a", permissions: new Set<string>(),
    });
    const group = { type: "group", id: "assigned" } as const;
    yield* access.permission("learner:read", group).pipe(run);
    yield* access.permission("course:read", { type: "course", id: group.id }).pipe(run);
    // @ts-expect-error A course permission cannot be checked against a group.
    const wrongScope = access.permission("course:read", group);
    expect(yield* wrongScope.pipe(run, Effect.flip)).toMatchObject({ _tag: "Forbidden" });
    expect(yield* base.permission("learner:read").pipe(run, Effect.flip))
      .toMatchObject({ _tag: "Forbidden" });
    expect(yield* access.permission("learner:read", { ...group, id: "different" }).pipe(run, Effect.flip))
      .toMatchObject({ _tag: "Forbidden" });
    expect(yield* access.permission("learner:read", { ...group, id: "unavailable" }).pipe(run, Effect.flip))
      .toBe(failure);
    const key: CurrentActor["actor"] = {
      type: "apiKey", apiKeyId: "key", owner: actor,
    };
    for (const context of [
      { actor, organizationId: "org-b" },
      { actor: key, organizationId: "org-a" },
      { actor, organizationId: null },
    ]) {
      expect(yield* access.permission("learner:read", group).pipe(
        Effect.provideService(CurrentActor, {
          ...context, permissions: base.permissionsForRoles(["admin"]),
        }),
        Effect.flip,
      )).toMatchObject({ _tag: "Forbidden" });
    }
  }),
);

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
