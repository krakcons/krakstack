import { expect, it } from "@effect/vitest";
import { Schema } from "effect";
import { accessTable } from "./index";
import { example } from "./index.preview";
import { AccessTablePropsSchema } from "./schema";
import { defineProjectAccess, defineResourceAccess, defineResourceAccessLabels } from "../index";

it("renders Registry definitions and treats unset role grants as empty", () => {
  const access = defineProjectAccess({
    project: "courses",
    permissions: ["course:read"],
    roles: { reader: ["course:read"], pending: undefined },
  });
  expect([...access.permissionsForRoles(["pending"])]).toEqual([]);
  expect(accessTable({ access }).tables[0]?.rows[0]?.cells).toEqual([
    { id: "reader", allowed: true },
    { id: "pending", allowed: false },
  ]);
});

it("keeps role grants separate from assignable API key grants", () => {
  const { tables } = accessTable({
    ...example("fr"),
    messages: { denied: "Refusé" },
  });
  expect(tables.map(({ rows }) => rows[1]?.cells)).toEqual([
    [
      { id: "owner", allowed: true },
      { id: "viewer", allowed: false },
    ],
    [
      { id: "user", allowed: false },
      { id: "organization", allowed: true },
    ],
  ]);
});

it("accepts a resource definition directly without loading role assignments", () => {
  const resourceAccess = defineResourceAccess({
    resources: {
      group: { roles: {
        viewer: ["learner:read"],
        manager: ["learner:read", "enrollment:extend"],
      } },
      course: { roles: { viewer: ["course:read"] } },
    },
    loadRoles: () => {
      throw new Error("The access table must not query assignments");
    },
  });
  const access = resourceAccess.catalog("group");
  const labels = defineResourceAccessLabels(access, {
    roles: { viewer: "Viewer", manager: "Manager" },
    permissions: {
      learner: { label: "Learners", actions: { read: "View roster" } },
      enrollment: { label: "Enrollments", actions: { extend: "Extend enrollment" } },
    },
  });
  expect(accessTable({ access, labels }).tables[0]?.rows[0]?.actionLabel).toBe("View roster");
  expect(access.actions).toEqual(["learner:read", "enrollment:extend"]);
  const decoded = Schema.decodeUnknownSync(AccessTablePropsSchema)({ access });
  for (const props of [{ access }, decoded]) {
    const { tables } = accessTable(props);
    expect(tables).toHaveLength(1);
    expect(tables[0]?.rows.map(({ permission, cells }) => ({ permission, cells }))).toEqual([
      {
        permission: "learner:read",
        cells: [{ id: "viewer", allowed: true }, { id: "manager", allowed: true }],
      },
      {
        permission: "enrollment:extend",
        cells: [{ id: "viewer", allowed: false }, { id: "manager", allowed: true }],
      },
    ]);
  }
});
