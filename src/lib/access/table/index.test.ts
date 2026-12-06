import { expect, it } from "@effect/vitest";
import { accessTable } from "./index";
import { example } from "./index.preview";
import { defineProjectAccess } from "../index";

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
